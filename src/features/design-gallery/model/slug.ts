/** "AppShell", "Without side navigation" → "appshell-without-side-navigation" */
export const slug = (...parts: string[]) => parts.join('-').toLowerCase().replaceAll(' ', '-');
