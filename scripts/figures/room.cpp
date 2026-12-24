// The painter of room.py: Gaussians flat on the picture, from the nearest to the farthest, tile by tile, and the gradient of it.
// room.py compiles it. g is n x 9 (u, v, the inverse covariance as three numbers, opacity, red, green, blue), half is n x 2, half
// the sides of the box of each.
#include <algorithm>
#include <cmath>
#include <vector>
#include <omp.h>

static const int S = 16;        // side of a tile, in pixels
static const float CUT = 9.0f;  // three sigmas, squared
static const float FULL = 0.002f;  // a tile that lets less light through than this is finished

using Tiles = std::vector<std::vector<int>>;

static Tiles tiles(const float* g, const float* half, int n, int nx, int ny) {
  Tiles t(nx * ny);
  for (int i = 0; i < n; i++) {
    const float *q = g + 9 * i, *b = half + 2 * i;
    if (!(q[5] > 0.004f)) continue;
    const int x0 = std::max(0, (int)std::floor((q[0] - b[0]) / S)), x1 = std::min(nx - 1, (int)std::floor((q[0] + b[0]) / S));
    const int y0 = std::max(0, (int)std::floor((q[1] - b[1]) / S)), y1 = std::min(ny - 1, (int)std::floor((q[1] + b[1]) / S));
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) t[y * nx + x].push_back(i);
  }
  return t;
}

// e^x between -4.5 and 0, to a thousandth
static inline float expo(float x) {
  float y = 1.0f + x / 64;
  y *= y; y *= y; y *= y; y *= y; y *= y; y *= y;
  return y * (1.0f + x * x / 128);
}

// the rows of a tile that a Gaussian reaches
static inline void rows(const float* q, const float* b, int oy, int& y0, int& y1) {
  y0 = std::max(0, (int)std::floor(q[1] - b[1] - oy));
  y1 = std::min(S, (int)std::ceil(q[1] + b[1] - oy) + 1);
}

static inline void alphas(const float* q, int ox, int oy, int y0, int y1, float* a) {
  for (int y = y0; y < y1; y++) {
    const float dy = oy + y + 0.5f - q[1], c0 = q[4] * dy * dy, c1 = 2 * q[3] * dy;
#pragma omp simd
    for (int x = 0; x < S; x++) {
      const float dx = ox + x + 0.5f - q[0], m = q[2] * dx * dx + c1 * dx + c0;
      a[y * S + x] = m < CUT ? q[5] * expo(-0.5f * m) : 0.0f;
    }
  }
}

extern "C" void paint(const float* g, const float* half, int n, int w, int h, float* out) {
  const int nx = (w + S - 1) / S, ny = (h + S - 1) / S;
  const Tiles t = tiles(g, half, n, nx, ny);
#pragma omp parallel for schedule(dynamic, 4)
  for (int k = 0; k < nx * ny; k++) {
    const int ox = (k % nx) * S, oy = (k / nx) * S;
    float T[S * S], C[3][S * S] = {}, a[S * S];
    std::fill(T, T + S * S, 1.0f);
    int since = 0;
    for (int i : t[k]) {
      const float* q = g + 9 * i;
      int y0, y1;
      rows(q, half + 2 * i, oy, y0, y1);
      alphas(q, ox, oy, y0, y1, a);
#pragma omp simd
      for (int p = y0 * S; p < y1 * S; p++) {
        const float lit = a[p] * T[p];
        C[0][p] += lit * q[6]; C[1][p] += lit * q[7]; C[2][p] += lit * q[8];
        T[p] -= lit;
      }
      if (++since == 16) { since = 0; if (*std::max_element(T, T + S * S) < FULL) break; }
    }
    for (int y = 0; y < S && oy + y < h; y++) for (int x = 0; x < S && ox + x < w; x++)
      for (int c = 0; c < 3; c++) out[3 * ((oy + y) * w + ox + x) + c] = C[c][y * S + x];
  }
}

// dimg is the gradient of the loss at each pixel, dg (n x 9) that of what paint() was given
extern "C" void unpaint(const float* g, const float* half, int n, int w, int h, const float* dimg, float* dg) {
  const int nx = (w + S - 1) / S, ny = (h + S - 1) / S, m = omp_get_max_threads();
  const Tiles t = tiles(g, half, n, nx, ny);
  std::vector<std::vector<float>> sum(m);
#pragma omp parallel
  {
    std::vector<float>& G = sum[omp_get_thread_num()];
    G.assign((size_t)n * 9, 0.0f);
    std::vector<float> A, B;  // the opacity of each Gaussian at each pixel, and the light that reaches it
#pragma omp for schedule(dynamic, 4)
    for (int k = 0; k < nx * ny; k++) {
      const int ox = (k % nx) * S, oy = (k / nx) * S;
      const std::vector<int>& L = t[k];
      if (A.size() < L.size() * S * S) { A.resize(L.size() * S * S); B.resize(L.size() * S * S); }
      float T[S * S], R[3][S * S] = {}, D[3][S * S] = {};
      std::fill(T, T + S * S, 1.0f);
      for (int y = 0; y < S && oy + y < h; y++) for (int x = 0; x < S && ox + x < w; x++)
        for (int c = 0; c < 3; c++) D[c][y * S + x] = dimg[3 * ((oy + y) * w + ox + x) + c];
      int last = 0, since = 0, y0, y1;
      for (; last < (int)L.size(); last++) {
        const float* q = g + 9 * L[last];
        float *a = &A[(size_t)last * S * S], *b = &B[(size_t)last * S * S];
        rows(q, half + 2 * L[last], oy, y0, y1);
        alphas(q, ox, oy, y0, y1, a);
#pragma omp simd
        for (int p = y0 * S; p < y1 * S; p++) { b[p] = T[p]; T[p] -= a[p] * T[p]; }
        if (++since == 16) { since = 0; if (*std::max_element(T, T + S * S) < FULL) { last++; break; } }
      }
      // from the farthest: R is the colour behind each one
      for (int j = last - 1; j >= 0; j--) {
        const float *a = &A[(size_t)j * S * S], *b = &B[(size_t)j * S * S], *q = g + 9 * L[j];
        float s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, s5 = 0, s6 = 0, s7 = 0, s8 = 0;
        rows(q, half + 2 * L[j], oy, y0, y1);
        for (int y = y0; y < y1; y++) {
          const float dy = oy + y + 0.5f - q[1];
#pragma omp simd reduction(+ : s0, s1, s2, s3, s4, s5, s6, s7, s8)
          for (int x = 0; x < S; x++) {
            const int p = y * S + x;
            const float dx = ox + x + 0.5f - q[0], lit = a[p] * b[p];
            const float e = lit * (D[0][p] * (q[6] - R[0][p]) + D[1][p] * (q[7] - R[1][p]) + D[2][p] * (q[8] - R[2][p]));
            s0 += e * (q[2] * dx + q[3] * dy); s1 += e * (q[3] * dx + q[4] * dy);
            s2 -= 0.5f * e * dx * dx; s3 -= e * dx * dy; s4 -= 0.5f * e * dy * dy;
            s5 += e;
            s6 += lit * D[0][p]; s7 += lit * D[1][p]; s8 += lit * D[2][p];
            for (int c = 0; c < 3; c++) R[c][p] += a[p] * (q[6 + c] - R[c][p]);
          }
        }
        float* o = &G[(size_t)L[j] * 9];
        o[0] += s0; o[1] += s1; o[2] += s2; o[3] += s3; o[4] += s4; o[5] += s5 / q[5]; o[6] += s6; o[7] += s7; o[8] += s8;
      }
    }
#pragma omp for
    for (int i = 0; i < n * 9; i++) { dg[i] = 0; for (const auto& s : sum) if (!s.empty()) dg[i] += s[i]; }
  }
}
