# Saracen Bridge Studio on Cloudflare Containers (1.3.15)

The web Studio, running in Cloudflare instead of on Tim's laptop. Everyone signs in at the same address as today;
the laptop no longer has to stay on.

## How it works

- **One container** runs the Studio (the same code as the desktop app, in web mode). It starts on the first visit
  of the day, which takes up to about a minute, and goes to sleep after 30 minutes with nobody using it.
- **The data lives in R2**, Cloudflare's file storage, in a bucket called `saracen-studio-data`. A container's own
  disk is wiped when it sleeps, so the Studio's folder is brought down from R2 when it starts, copied back every two
  minutes, and copied again when it's told to stop. Databases are copied with SQLite's own backup, so a copy taken
  mid-write is still whole. People stay signed in across a sleep.
- **A small Worker** in front passes every request to the container.
- **Cost:** Cloudflare's Workers Paid plan ($5 a month) is needed. The container is a standard-1 (half a CPU, 4 GB
  of memory). Using Cloudflare's published rates, 12 hours of use a day comes to roughly $15 a month on top of the
  plan; hours it's asleep cost nothing. R2 storage is a few cents a month at the Studio's size.

## Setting it up (once)

Everything here is done in Jon's Cloudflare account, signed in by Tim or Jon.

1. **Workers Paid plan.** Workers & Pages › Plans › Workers Paid.
2. **An R2 key for the Studio's data.** R2 › Manage API tokens › Create API token: permission **Object Read &
   Write**, applied to the bucket `saracen-studio-data` only (create the bucket first under R2 › Create bucket if
   it isn't listed). Keep the **Access Key ID** and **Secret Access Key** it shows; they're shown once.
3. **A deploy token for GitHub.** My Profile › API Tokens › Create Token › "Edit Cloudflare Workers" template, and
   add **Containers: Edit** and **Workers R2 Storage: Edit**. Account: Jon's.
4. **GitHub secrets.** In the repository: Settings › Secrets and variables › Actions › New repository secret:
   `CLOUDFLARE_API_TOKEN` (the token from step 3) and `CLOUDFLARE_ACCOUNT_ID` = `fbd8a17293762b3c64148025a46c8643`.
5. **Deploy.** Actions › **Deploy to Cloudflare** › Run workflow (pick the branch to deploy). It builds the
   container and creates the Worker `saracen-studio`.
6. **The Worker's secrets.** Workers & Pages › saracen-studio › Settings › Variables and Secrets › Add, type
   **Secret**: `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` (from step 2). Optional: `STUDIO_AI_KEY`, the company's
   OpenAI key; otherwise an admin adds the key in the Studio under Settings › AI brain.
7. **Bring the laptop's data across.** On the laptop, stop the web host, then zip the folder
   `%APPDATA%\SaracenStudioWeb` (right-click › Send to › Compressed folder) and name it `SaracenStudioWeb.zip`. In
   Cloudflare: R2 › saracen-studio-data › Upload, into a folder named `seed`. On its first start the Studio unpacks
   it: everyone's logins, Libraries and settings come across. (It's only used while the bucket has no Studio data.)
8. **Try it** at the Worker's own address (Workers & Pages › saracen-studio, the `workers.dev` link). Sign in,
   open a script, run Settings › Test the AI brain.
9. **Move the real address.** Once it works: Zero Trust › Networks › Tunnels, remove the laptop's public hostname
   `studio.twokingdomsentertainment.com`; then saracen-studio › Settings › Domains & Routes › Add › Custom domain ›
   `studio.twokingdomsentertainment.com`. The landing page's Studio buttons already point there.

## Looking after it

- **Logs:** Workers & Pages › saracen-studio › Logs (the Worker) and Containers › saracen-studio (the container).
- **Updating:** run the Deploy workflow again. The next start uses the new version; the data in R2 is untouched.
- **Admins:** only Tim and Jon, and their admin logins come across with the data in step 7. The website adds
  members only.
- **Backups:** R2 holds the live copy. For a dated copy, download the bucket's `studio` folder from time to time.

## Testing without Cloudflare

```sh
docker build -f packaging/cloudflare/Dockerfile -t saracen-studio .
docker run -p 8080:8080 -e RCLONE_CONFIG_R2_TYPE=local -e R2_BUCKET=/r2 -v "$PWD/r2:/r2" saracen-studio
```

The `r2` folder stands in for the bucket.
