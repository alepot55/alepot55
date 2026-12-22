## Two features ask a model, two are a database

| Feature | Comes from |
| --- | --- |
| Summary of a text | Gemini |
| Map of concepts and how they connect | Gemini |
| Quotes with notes, to share | PostgreSQL |
| Library with search | PostgreSQL |

The map only came back in the same shape every time once the prompt carried worked examples.

## Three services on 2 clouds, for one person

The Python service ran in Docker on Google Cloud, the site and the database on Vercel. Keeping them running took more time than a project of this size deserved.

## Today only the first page is up

The service behind it no longer runs, so signing in fails.
