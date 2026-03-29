import { Router, type IRouter } from "express";

const router: IRouter = Router();

const GITHUB_API = "https://api.github.com";

const githubHeaders: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "portfolio-due-diligence-tool",
};

if (process.env.GITHUB_TOKEN) {
  (githubHeaders as Record<string, string>)["Authorization"] =
    `Bearer ${process.env.GITHUB_TOKEN}`;
}

router.get("/github/profile/:username", async (req, res) => {
  const { username } = req.params;
  try {
    const response = await fetch(`${GITHUB_API}/users/${username}`, {
      headers: githubHeaders,
    });
    if (response.status === 404) {
      res.status(404).json({ error: "GitHub user not found" });
      return;
    }
    if (!response.ok) {
      req.log.error({ status: response.status }, "GitHub API error");
      res.status(502).json({ error: "GitHub API error" });
      return;
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch GitHub profile");
    res.status(502).json({ error: "Failed to reach GitHub API" });
  }
});

router.get("/github/repos/:username", async (req, res) => {
  const { username } = req.params;
  try {
    const response = await fetch(
      `${GITHUB_API}/users/${username}/repos?per_page=100&sort=pushed&direction=desc`,
      { headers: githubHeaders },
    );
    if (response.status === 404) {
      res.status(404).json({ error: "GitHub user not found" });
      return;
    }
    if (!response.ok) {
      req.log.error({ status: response.status }, "GitHub API error");
      res.status(502).json({ error: "GitHub API error" });
      return;
    }
    const repos: Record<string, unknown>[] = await response.json();

    const enriched = repos.map((repo) => ({
      ...repo,
      has_readme:
        repo.description !== null &&
        (repo.description as string).length > 0,
    }));

    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch GitHub repos");
    res.status(502).json({ error: "Failed to reach GitHub API" });
  }
});

router.get("/github/events/:username", async (req, res) => {
  const { username } = req.params;
  try {
    const response = await fetch(
      `${GITHUB_API}/users/${username}/events/public?per_page=100`,
      { headers: githubHeaders },
    );
    if (response.status === 404) {
      res.status(404).json({ error: "GitHub user not found" });
      return;
    }
    if (!response.ok) {
      req.log.error({ status: response.status }, "GitHub API error");
      res.status(502).json({ error: "GitHub API error" });
      return;
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch GitHub events");
    res.status(502).json({ error: "Failed to reach GitHub API" });
  }
});

export default router;
