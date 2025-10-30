Hey everyone who is going to work on this one!! See rough table of contents:

[1] Important notes
[2] How do I run this...
[3] How does this work, general overview???
[4] What is to be done (what should I do?)


[Section 1 - Important Notes] Okay there are a few important things:
    - Why does the UI look completely nothing like I was expecting??? Yeah so this is not actually the UI, it's a placeholder for the real UI. Completely ignore it, and see subsequent bullet point to find out why it's like this.
    - Ignore any comments that are longer than like 1-2 lines, this extension is based on another chrome extension I've made and I haven't removed all traces of that yet. As such, many things are like vestigial from it! Ignore that stuff.
    - DO NOT MODIFY lwarp.css. Do not do it you will run into so many issues. If you need to make any adjustments do it via lwarp-help.css.
    - DO THE HTML IFRAME SIMUALTION AND PDF EXPORTING INSIDE OF POPUP. If necessary, we can transfer the zip to the regular web frame.
    - I WAS PROMISED THIS THING CAN GET THE SESSION_RESULTS HOW DO I SEE THESE. Open extension on correct webpage, then inspect element on popup. Then, run in console getStudentResult(ind), where ind is the student index id (not Student ID!). If you did everything correctly, it will print out something like the following form: "{questions: Array(5), answer: Array(4)}", where expanding these provides the desired data.
     - Why does the HTML file look so stretched???? The HTML file should be viewed in print format (press CTRL + P). If not, it will look silly and stretched.
     - If I missed something, just message me on slack.


[Section 2 - How do I run this...] This one is pretty simple. Download this folder and its contents (CanvasExporter), then go to chrome extensions, add this as an unpacked extension, and run by going to the canvas speed grader page of a quiz, clicking the extensions in the top right, and clicking on the little icon. Open the extension in a URL like this: https://canvas.wisc.edu/courses/463656/gradebook/speed_grader?assignment_id=2784830&student_id=385605. Note: EVERY TIME YOU NEED TO RUN THIS, MAKE SURE THAT IT HAS PERMISSIONS TO THE SITE OR IT WILL DO NOTHING. Also, if you change the code of the extension, you must reload it for it to take effect. Also, if it produces errors, THESE WILL NOT CLEAR UNTIL YOU CLEAR THEM MANUALLY. They persist across refreshes.

[Section 3 - How does this work, general overview???] This is a chrome extension that works on top of Chrome's extension framework library thing. I take advantage of a lot of things that it offers to streamline the process of doing everything. This will be explained a lot more later. There are three important parts to this Canvas exporter, and one currently useless part (Part 4).

Part 1 is the background process / service worker (called 'background.js'), which is where "computation" should take place. This persists across opening and closing of the popup (Part 2), and should be where you do your fetch requests to bypass CORS. It keeps track of important variables too, so use these if you need to call stuff...

Part 2 is the popup (called 'exporter.html' and 'exporter.js'). There are actually two popups - the small useless top left one which I provided a 250000 ms timeout (this will be changed) which is useless because it has bad persistence (closes on deselect) - and the new one that opens in a new window. All future mention of "popup" will be about this one, it is the useful one. Currently, the UI of this one is a terrible placeholder (see Important Notes), so like don't worry about it. This popup is where the user will interact. The popup is responsible for, on initialization, working with three important web IDs: itself, the background process (innate), and the original Canvas web page. The background process, though, is actually the one storing these pretty much, but it provides the popup with some stuff. The background and popup communicate via the chrome listener system to pass information calculated from the BG proc to the popup and vice versa. 

Part 3 is the actual website. Like mentioned before, you should be opening the extension in a url like "https://canvas.wisc.edu/courses/463656/gradebook/speed_grader?assignment_id=2784830&student_id=385605", as this lets you use the external_tool_url param which is very kind. Ocassionally, the bg proc will inject code into this page via chrome.scripting.executeScript!

Part 4 is useless right now (called 'content.js'). This is a more involved way to inject stuff into actual website, but is currently not necessary! I'm just keeping it around in case it becomes useful later.

Okay now this is how the main portion works. There are still two more things to explain: how do we go Data -> HTML, and how do we go HTML -> PDF.

Data -> HTML: We are trying to mimic the result of latex compilation via an HTML file because it's much much much faster. To do this, I'm taking advantage of something native to latex called lwarp, which is a tool meant to convert tex into html. However, it's pretty bad, and also is meant for tex, but I'm hijacking like the (moderately good) css and (terrible) html conversions, then manually adjusting the html to actually look how it should. This is orders of magnitude faster probably, and also works well with the format that we receive the session_result answers and questions in (see Section 4 for more info).

HTML -> PDF and Zip: We use two JS libraries, html2pdf and jszip to handle this. These are decently lightweight, and I think both work. We don't need to worry too much about this stuff, just call it and it will work. This is also in NOTESTOME.txt, but I'll put in here also:

// FOR PDF:

const element = document.querySelector('.textbody'); // instead of body

const opt = {
  margin: 0.25, 
  filename: 'page.pdf',
  image: { type: 'jpeg', quality: 0.98 },
  html2canvas: { scale: 2, useCORS: true },
  jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
};

html2pdf().set(opt).from(element).save();


[Section 4 - What is to be done (what should I do?)] There are a few tasks.
    1. Continue working on "quiz2_in_person_html.html" to get it to look more like the Quiz 2 real latex pdf export. I already made the first page look very very close!!! Now, you need to add a js function to background.js which takes the data found, then naturally formulates all the questions nicely. IMPORTANT NOTES: the reason this is in HTML is because it works nicely to transfer the MathJAX formulas, which in the session_results export as img with src. Preform the following preprocessing step: replace <<<src="/equation - src="https://canvas.wisc.edu/equation>>>, and all the images will load nicely and you will be a happy camper because you can directly put these into the HTML doc and it will work. Yay!!!! So, in other words, make it so that the template including and past page 2 in "quiz2_in_person_html.html" can accomodate arbitrary question data. See the already existing file to identify what a html2pdf page break indicator looks like! Note: for multiple choice questions, you might need to make another fetch query! This should be done in BG and passed into popup afterwards.

    2. Work on the Frontend popup UI. Really all that needs to be crucially implemented is the "export all" button, but at this link are the desired specifications: https://docs.google.com/document/d/1l6ejxjfcWKA6DjglRVTZRE_4I3IV9fYLVZMoyxhmRVs/edit?usp=sharing. Go to it!!! Also, please ensure clicking into a different tab does not load a new page, but just hides and shows different divs. This is to ensure we don't lose data!

