/**
 * Everything on the CV, by area. Nothing is rated: the table on the home page says in which works
 * a tool was used, and the lists under it have the rest.
 */
export const skills: Record<string, string[]> = {
  Programming: ["Python", "C++", "C", "Java", "SQL", "JavaScript", "TypeScript"],
  Models: ["PyTorch", "TensorFlow", "Scikit-learn", "LLM APIs", "Claude", "Gemini", "OpenAI API", "Ollama"],
  Systems: ["CUDA", "OpenAI Triton", "MLIR", "LLVM", "Linux", "Docker", "GCP", "AWS"],
  Data: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "Spark"],
  "Formal methods": ["Z3 SMT Solver"],
  Web: ["React", "Node.js", "FastAPI"],
}
