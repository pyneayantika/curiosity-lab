/** Where the installed app opens: Today if a child is already picked, otherwise the parent page. */
export function launchPath(hasActiveChild: boolean): "/today" | "/parent" {
  return hasActiveChild ? "/today" : "/parent";
}
