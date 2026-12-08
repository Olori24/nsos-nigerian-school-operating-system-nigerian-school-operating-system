# Local AI development with Colibrì

Colibrì can provide a local OpenAI-compatible model endpoint for development. This is opt-in and does not replace NSOS's configured provider in deployments.

## Start Colibrì on your development computer

Clone the upstream source and run its setup flow. On Linux or macOS:

```bash
git clone https://github.com/JustVugg/colibri.git
cd colibri
./start-here.sh
```

On Windows, download and extract the repository, then run `START-HERE.bat`. The setup recommends a model based on available RAM and disk. GLM-5.2 is a very large option; choose the model the setup says fits your machine rather than assuming the video’s model is appropriate. Colibrì prints its OpenAI base URL when the server starts. Its usual local URL is `http://127.0.0.1:8000/v1`.

Check the available model ID from the same computer:

```bash
curl -s http://127.0.0.1:8000/v1/models
```

## Opt in for this local development process

Copy the following into your untracked local environment file. Set `COLIBRI_MODEL` to an `id` returned by `/v1/models`. Keep `COLIBRI_LOCAL_ENABLED=false` for normal development unless you want this app's LLM requests to use Colibrì.

```dotenv
COLIBRI_LOCAL_ENABLED=true
COLIBRI_BASE_URL=http://127.0.0.1:8000/v1
COLIBRI_API_KEY=
COLIBRI_MODEL=replace-with-id-from-v1-models
COLIBRI_TIMEOUT_MS=180000
```

Do not change `BUILT_IN_FORGE_API_URL` to point at Colibrì. That setting also serves maps, storage, notifications and other platform integrations. Colibrì only replaces the LLM transport when the local flag is explicitly enabled. The existing model argument is then replaced with `COLIBRI_MODEL`.

The local override is rejected in Vercel and production environments. Requests do not silently fall back to a cloud model if Colibrì is unavailable. Colibrì must be running on the same computer as the NSOS server process; a hosted preview cannot reach your laptop's loopback address.

Use synthetic or de-identified records while developing. Colibrì's OpenAI-compatible API does not guarantee that every model supports every tool, schema, or request feature used by NSOS. Verify the AI feature you are testing against the selected model. For setup details and protocol limits, see the [Colibrì quickstart](https://github.com/JustVugg/colibri/blob/main/docs/quickstart.md) and [API overview](https://github.com/JustVugg/colibri/blob/main/docs/api-reference/overview.mdx).
