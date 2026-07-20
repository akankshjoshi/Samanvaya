# Deploying SAMANVAYA to Microsoft Azure

This deploys the **whole system** — dashboard *and* AI model — as one container
on **Azure Container Apps**, reachable at a single HTTPS URL.

You do **not** need Docker installed. Azure builds the image in the cloud.

**Time:** ~40 minutes, most of it waiting for the build.
**Do this at least a day before your presentation.**

---

## Why Azure Container Apps (and not the other Azure options)

| Option | Verdict |
|---|---|
| **Container Apps** | ✅ **Use this.** Free HTTPS, enough RAM, no servers to manage |
| Container Instances (ACI) | ❌ HTTP only — the browser blocks webcam access without HTTPS, so live detection dies |
| App Service | ⚠️ Works, but you must pick B2 or higher for RAM; more fiddly |
| Azure Kubernetes (AKS) | ❌ Massive overkill for one container |

HTTPS is non-negotiable: browsers refuse camera access on plain HTTP, so the
Live Camera demo would fail on any HTTP-only host.

---

## Before you start

- An Azure account — **azure.microsoft.com/free**. If you have a college email,
  use **Azure for Students** (azure.microsoft.com/free/students): $100 credit,
  no credit card required.
- Your `~/demoprojectmba/.env` file open — you'll copy 3 values from it.

---

## Step 1 — Install the Azure CLI

```bash
brew install azure-cli
```

Takes a few minutes. Verify:

```bash
az version
```

---

## Step 2 — Log in

```bash
az login
```

A browser window opens — sign in there. It then prints your subscription.

---

## Step 3 — Create a resource group

A resource group is just a folder holding everything, so you can delete it all
in one command later. `centralindia` keeps latency low for a Bangalore demo.

```bash
az group create \
  --name samanvaya-rg \
  --location centralindia
```

---

## Step 4 — Create a container registry

This stores your built image. **The name must be globally unique across all of
Azure** — add digits until it's accepted, and use that same name everywhere below.

```bash
az acr create \
  --resource-group samanvaya-rg \
  --name samanvayaacr2026 \
  --sku Basic \
  --admin-enabled true
```

> If you get "name is already in use", change `samanvayaacr2026` to something
> else (lowercase letters and numbers only) and re-run.

---

## Step 5 — Build the image in the cloud

This is the long one — **15–25 minutes**. Azure installs PyTorch, builds your
React app and bakes in the model weights.

Replace the three `PASTE_...` values with the real ones from your `.env`,
then run it as a single command:

```bash
cd ~/demoprojectmba

az acr build \
  --registry samanvayaacr2026 \
  --image samanvaya:v1 \
  --build-arg VITE_SUPABASE_URL="PASTE_YOUR_SUPABASE_URL" \
  --build-arg VITE_SUPABASE_ANON_KEY="PASTE_YOUR_ANON_KEY" \
  --build-arg VITE_GOOGLE_MAPS_API_KEY="PASTE_YOUR_MAPS_KEY" \
  .
```

Don't miss the lone `.` on the last line — that's the build context.

Wait for `Run ID: ... succeeded`.

> These `VITE_` keys get compiled into the JavaScript every visitor downloads,
> so they are public by design. That is normal for Supabase's anon key — what
> actually protects your data is Row Level Security, which is still on your
> to-do list.

---

## Step 6 — Create the Container Apps environment

```bash
az containerapp env create \
  --name samanvaya-env \
  --resource-group samanvaya-rg \
  --location centralindia
```

Takes ~3 minutes. If it complains the provider isn't registered, run
`az provider register --namespace Microsoft.App` and wait a minute.

---

## Step 7 — Deploy the app

```bash
az containerapp create \
  --name samanvaya \
  --resource-group samanvaya-rg \
  --environment samanvaya-env \
  --image samanvayaacr2026.azurecr.io/samanvaya:v1 \
  --registry-server samanvayaacr2026.azurecr.io \
  --target-port 7860 \
  --ingress external \
  --cpu 2 --memory 4Gi \
  --min-replicas 1 --max-replicas 1
```

**Why `--min-replicas 1 --max-replicas 1` matters:**

- **min 1** — the model takes ~30s to load. Scaling to zero means the first
  visitor after an idle period waits through that. Keep one instance warm.
- **max 1** — the pending-detection queue lives in the server's memory
  (`pending_detections`). With two instances, a guard could approve an alert on
  one while the other never sees it. Until that queue moves into Supabase, this
  app must run as a single instance.

---

## Step 8 — Get your URL

```bash
az containerapp show \
  --name samanvaya \
  --resource-group samanvaya-rg \
  --query properties.configuration.ingress.fqdn \
  --output tsv
```

Prints something like `samanvaya.wittysky-1234.centralindia.azurecontainerapps.io`.
Your site is `https://` + that.

---

## Step 9 — Tell the app its own address

Snapshot image links are built from this. Without it they point at localhost and
the guard console shows broken images. Paste the URL from Step 8:

```bash
az containerapp update \
  --name samanvaya \
  --resource-group samanvaya-rg \
  --set-env-vars SAMANVAYA_PUBLIC_URL="https://PASTE_YOUR_URL_HERE"
```

---

## ✅ Check it worked

1. Open your `https://...` URL
2. Log in with the **👮 Forest Guard** demo button
3. Go to the **AI Model** page

You should see the green **MODEL LIVE** pill and `YOLO-World`. Upload a photo —
it should draw boxes and return a prediction. Then try **Live Camera**; the
browser will ask for camera permission (this works because Azure gave you HTTPS).

---

## 💸 Cost — read this

A 2 vCPU / 4 GB instance running 24/7 is **not** covered by the free monthly
grant. Expect roughly **$50–100/month** if you leave it running, plus ~$5/month
for the registry. Check current rates on the Azure pricing page — I can't verify
today's numbers, and they vary by region.

**Protect yourself:**

- Use **Azure for Students** ($100 credit) if you're eligible
- Set a **budget alert**: Azure Portal → Cost Management → Budgets
- **Delete everything the moment the presentation is over:**

```bash
az group delete --name samanvaya-rg --yes --no-wait
```

That one command removes the app, the environment and the registry. Nothing
keeps billing.

To pause instead of deleting (cheaper, but ~1–2 min cold start on next visit):

```bash
az containerapp update --name samanvaya --resource-group samanvaya-rg --min-replicas 0
```

---

## Pushing an update later

After changing code, rebuild with a new tag and point the app at it:

```bash
cd ~/demoprojectmba

az acr build --registry samanvayaacr2026 --image samanvaya:v2 \
  --build-arg VITE_SUPABASE_URL="..." \
  --build-arg VITE_SUPABASE_ANON_KEY="..." \
  --build-arg VITE_GOOGLE_MAPS_API_KEY="..." \
  .

az containerapp update --name samanvaya --resource-group samanvaya-rg \
  --image samanvayaacr2026.azurecr.io/samanvaya:v2
```

Each rebuild is another 15–25 minutes, so finish your code changes before you
start deploying.

---

## If something breaks

**See the live logs:**

```bash
az containerapp logs show --name samanvaya --resource-group samanvaya-rg --follow
```

| Symptom | Likely cause |
|---|---|
| Build fails in Step 5 | Read the error line; paste it to me |
| Site loads, AI page says "offline" | Container ran out of memory — confirm `--memory 4Gi` |
| Guard console images broken | Step 9 was skipped or has a typo |
| Camera permission denied | You opened `http://` — must be `https://` |
| Everything times out | Wrong `--target-port`; it must be **7860** |

---

## Honest caveats

**The container build is untested.** Docker isn't installed on your Mac, so I
verified the server and site work together locally (one port, model returning
Elephant 88%), but the image build itself has never been run. Step 5 is where a
surprise would appear. Leave time for it.

**Inference will be slower than your laptop.** Azure gives you CPU, not GPU —
expect noticeably more than the 57–106ms you get locally, plus network time.

**Present from your laptop.** Run `python camera_monitor.py` and `npm run dev`
locally for the actual demo; it's faster and can't be broken by network or cold
starts. Use the Azure URL as proof the system is deployed and publicly
reachable — which is what evaluators actually want to see.
