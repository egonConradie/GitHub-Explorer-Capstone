const express = require("express");
const axios = require("axios");
const helmet = require("helmet");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Security and Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

const GITHUB_BASE_URL = "https://api.github.com";

// 1. Search for users
app.get("/api/search/:username", async (req, res) => {
  try {
    const response = await axios.get(
      `${GITHUB_BASE_URL}/search/users?q=${req.params.username}`,
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users from GitHub" });
  }
});

// 2. Get user profile and repositories
app.get("/api/user/:username", async (req, res) => {
  try {
    const userDetails = await axios.get(
      `${GITHUB_BASE_URL}/users/${req.params.username}`,
    );
    const userRepos = await axios.get(
      `${GITHUB_BASE_URL}/users/${req.params.username}/repos`,
    );
    res.json({ profile: userDetails.data, repos: userRepos.data });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user details" });
  }
});

// 3. Get repository details and last 5 commits
app.get("/api/repo/:owner/:repo", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const repoInfo = await axios.get(
      `${GITHUB_BASE_URL}/repos/${owner}/${repo}`,
    );
    const commits = await axios.get(
      `${GITHUB_BASE_URL}/repos/${owner}/${repo}/commits?per_page=5`,
    );
    res.json({
      details: repoInfo.data,
      commits: commits.data.map((c) => c.commit.message),
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching repository details" });
  }
});

app.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));
module.exports = app;
