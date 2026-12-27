
import { App } from "./script.js";
export function registerActions(actions){
  actions.register({name:"get_issue_state",effect:"read",
    description:"Read live GitHub issue #1 state, reproduction and patch state. Call before answering about the issue.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:()=>App.page.getState()});
  actions.register({name:"run_repro",effect:"write",
    description:"Only when the visitor asks: run the in-browser reproduction total(100,10) on live checkout.js from GitHub and return expected vs actual and root cause.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:()=>App.page.runRepro()});
  actions.register({name:"draft_patch",effect:"irreversible",
    description:"Only when the visitor asks: draft (never merge) the one-line patch after a successful reproduction and verify it in-browser. The browser asks the visitor to confirm.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:()=>App.page.draftPatch()});
  actions.register({name:"fetch_issue",effect:"read",
    description:"Fetch live GitHub issue #1 from rez-crew/patchpilot-web-demo. Call first when triaging.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:()=>App.page.fetchIssue()});
  actions.register({name:"fetch_code",effect:"read",
    description:"Fetch live checkout.js from GitHub main of rez-crew/patchpilot-web-demo.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:()=>App.page.fetchCode()});
}
