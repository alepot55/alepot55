## Four systems since April 2026

| System | What it does |
| --- | --- |
| Agent platform | Takes the description of an agent and deploys it |
| Content platform | Began with one client, and is now a product used by 6 global luxury fashion brands |
| Content generation | For fashion and luxury, inside the rules of each brand |
| Fraud prediction | 5 models compared on one problem |

I joined the Milan office in April as a visiting engineer and have been permanent since October. I sit with the client from the first conversation until the system is in use. The stack is Google Cloud and Vertex AI. I also run an internal Tech Hour for senior BCG X engineers, on how agents are built, where they break and how to evaluate them.

## Five parts every agent shares, three of its own

::figure fleet

An agent needs a way to call tools, limits on what it may do, a test of whether it works, a path to production, and a record of which step failed. Those five are nearly the same every time, so the platform keeps them. A new agent adds its task, the tools it may touch, and the checks that say it did the job.

## Evaluation is about half of the work

For a luxury brand a sentence in the wrong voice is a real mistake, so the rules and the tests around a model take as long as the model does. For fraud I compared five models on the same data, and looked at the cases where their order changes.
