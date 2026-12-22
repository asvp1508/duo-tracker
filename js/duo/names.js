const mails={};
const nameOf=id=>id===me?(S.nick||names[id]||"You"):(names[id]||buddies[id]?.nick||mails[id]||"Your buddy");
const firstName=id=>nameOf(id).split(" ")[0];
function loadNames(){}
