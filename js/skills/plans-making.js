/* Ready-made plans: skills where you make something. k: key, ic: picture, n: name, aim: what you can do at the end, min: minutes a day,
   at: a free place to learn it [name, address], st: the stages, each [name, its steps]. A step is something you can check, not "learn about". */
const SK_PLANS=[
{k:"code",ic:"💻",n:"Coding",aim:"Build a small app that someone else uses",min:25,at:["CS50, Harvard's free course","https://cs50.harvard.edu/x/"],st:[
 ["Basics",["Write a program that asks for a name and answers it","Make a number guessing game with a loop and an if","Turn code you repeat into one function and use it three times"]],
 ["Make things",["Make a to-do list that remembers its items after you close it","Fix a bug by reading the error message yourself","Put your code on GitHub"]],
 ["Ship it",["Write half a page: who your app is for and the one thing it does","Build the smallest version that works","Watch someone use it, then fix what confused them"]]]},
{k:"draw",ic:"✏️",n:"Drawing",aim:"Draw what's in front of you so people recognize it",min:20,at:["Drawabox","https://drawabox.com/lessons"],st:[
 ["Control",["Fill a page with straight lines drawn in one stroke","Fill a page with ellipses that touch both edges","Draw 25 boxes in perspective"]],
 ["See shapes",["Break five objects at home into boxes, cylinders and balls","Shade a ball and a box from one light","Draw your own hand three times on one page"]],
 ["Real things",["Draw a room corner with correct perspective","Draw a person from a photo in 20 minutes","Redraw your first page and compare them"]]]},
{k:"video",ic:"🎬",n:"Video editing",aim:"Edit a two minute video people watch to the end",min:25,at:["DaVinci Resolve training","https://www.blackmagicdesign.com/products/davinciresolve/training"],st:[
 ["Cut",["Cut five clips into a 30 second story","Take out every pause and filler word from a talking clip","Cut one scene to the beat of a song"]],
 ["Sound and picture",["Lower the music under a voice so every word is clear","Match the color of two clips filmed in different light","Add titles that stay up long enough to read twice"]],
 ["Finish",["Write a first three seconds that makes people stay","Edit a full two minute video","Show it to someone, note where they got bored, and cut that part"]]]},
{k:"write",ic:"✍️",n:"Writing",aim:"Write a page people finish and remember",min:20,at:["Purdue Online Writing Lab","https://owl.purdue.edu/"],st:[
 ["Clear",["Write 200 words about your day without stopping","Cut an old paragraph to half its length and keep the point","Rewrite ten sentences so a person does something in each"]],
 ["Interesting",["Describe a place without saying how it felt","Write three different first lines for one story","Copy a page you love by hand and note what the writer did"]],
 ["Finished",["Write one full page with a beginning, a turn and an end","Leave it for two days, then rewrite it","Give it to someone and ask where they stopped caring"]]]}];
