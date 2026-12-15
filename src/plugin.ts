import streamDeck from "@elgato/streamdeck";
import { CopilotUsageAction } from "./actions/copilot-usage.js";
import { GitHubCli } from "./copilot/gh-cli.js";
import { GitHubAuth } from "./copilot/github-auth.js";
import { GitHubCopilotUsageProvider } from "./copilot/usage-provider.js";
import { CopilotUsageStore } from "./copilot/usage-store.js";

streamDeck.logger.setLevel("info");

const githubCli = new GitHubCli();
const usageProvider = new GitHubCopilotUsageProvider(new GitHubAuth(githubCli));
const usageStore = new CopilotUsageStore(usageProvider);

streamDeck.actions.registerAction(new CopilotUsageAction(usageStore, githubCli));
streamDeck.connect();
