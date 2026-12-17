// Where the tool lives and what to tell an agent. Change these in one place.
// The tool's own repository is generated from src/prototype-settings/ (npm run export:wireframe).
export const REPO_URL = 'https://github.com/stephencalvillo-stripe/wireframe-mode';
export const REPO_BRANCH = 'main';
export const REPO_TREE_URL = REPO_URL;
export const README_URL = `${REPO_URL}/blob/${REPO_BRANCH}/README.md`;
export const SKILL_URL = `${REPO_URL}/blob/${REPO_BRANCH}/.cursor/skills/add-wireframe-mode/SKILL.md`;

export const AGENT_PROMPT = `Add wireframe mode to this prototype.

Source: ${REPO_URL}
Read .cursor/skills/add-wireframe-mode/SKILL.md and README.md there, then:
1. Copy that repo's src/ folder into this project as src/prototype-settings/.
2. npm install modern-screenshot
3. Mount <PrototypeSettings storageKey="<this-prototype>" surface="<this-prototype>" /> once, inside the app root.
4. Run it, click the pen, pick a few things, and fix anything that looks off with props, not by editing the tool.
Leave the rest of the app unchanged.`;

export const MOUNT_SNIPPET = `import PrototypeSettings from './prototype-settings/PrototypeSettings';

<PrototypeSettings storageKey="my-prototype" surface="my-prototype" />`;
