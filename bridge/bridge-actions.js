// Shared with partner sites: live read of the GitHub issue + code.
export function registerActions(actions){
  actions.register({name:"get_issue_state",effect:"read",availability:"bridge",callerOrigins:["*"],
    description:"Read live GitHub issue #1 and checkout.js from rez-crew/patchpilot-web-demo.",
    inputSchema:{type:"object",properties:{},additionalProperties:false},
    execute:async()=>{
      const [i,c]=await Promise.all([
        fetch("https://api.github.com/repos/rez-crew/patchpilot-web-demo/issues/1").then(r=>r.json()),
        fetch("https://raw.githubusercontent.com/rez-crew/patchpilot-web-demo/main/checkout.js").then(r=>r.text())]);
      return {issue:{id:"#"+i.number,title:i.title,state:i.state,url:i.html_url},file:"checkout.js",code:c,
        expected:"total(100,10) = 90",reported:"total(100,10) = 80"};
    }});
}
