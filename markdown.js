const editor = document.getElementById("editor");
const preview = document.getElementById("preview");

editor.addEventListener("input", updatePreview);
editor.addEventListener("keydown", shortcuts);

function updatePreview(){
    let text = editor.value;

    // Code blocks
    text = text.replace(/```([\s\S]*?)```/g,
        "<pre><code>$1</code></pre>");

    // Headers
    text = text.replace(/^###### (.*$)/gim,"<h6>$1</h6>");
    text = text.replace(/^##### (.*$)/gim,"<h5>$1</h5>");
    text = text.replace(/^#### (.*$)/gim,"<h4>$1</h4>");
    text = text.replace(/^### (.*$)/gim,"<h3>$1</h3>");
    text = text.replace(/^## (.*$)/gim,"<h2>$1</h2>");
    text = text.replace(/^# (.*$)/gim,"<h1>$1</h1>");

    // Bold, Italic, Strike
    text = text.replace(/\*\*(.*?)\*\*/g,"<b>$1</b>");
    text = text.replace(/\*(.*?)\*/g,"<i>$1</i>");
    text = text.replace(/~~(.*?)~~/g,"<del>$1</del>");

    // Blockquote
    text = text.replace(/^> (.*$)/gim,"<blockquote>$1</blockquote>");

    // Lists
    text = text.replace(/^\- (.*$)/gim,"<li>$1</li>");
    text = text.replace(/(<li>.*<\/li>)/g,"<ul>$1</ul>");

    // Links
    text = text.replace(/\[(.*?)\]\((.*?)\)/g,
        "<a href='$2' target='_blank'>$1</a>");

    // Images
    text = text.replace(/\!\[(.*?)\]\((.*?)\)/g,
        "<img src='$2' alt='$1' width='200'>");

    // Tables
    text = text.replace(/\|(.+)\|/g, function(match){
        let cells = match.split("|").filter(c=>c.trim()!="");
        let row="<tr>";
        cells.forEach(c=> row += "<td>"+c.trim()+"</td>");
        row+="</tr>";
        return row;
    });

    preview.innerHTML = text;
}

// Toolbar functions
function wrap(symbol){
    let start = editor.selectionStart;
    let end = editor.selectionEnd;
    let selected = editor.value.substring(start,end);
    editor.setRangeText(symbol + selected + symbol);
    updatePreview();
}

function insert(text){
    editor.setRangeText(text);
    updatePreview();
}

// Keyboard shortcuts
function shortcuts(e){
    if(e.ctrlKey && e.key==="b"){
        e.preventDefault();
        wrap("**");
    }
    if(e.ctrlKey && e.key==="i"){
        e.preventDefault();
        wrap("*");
    }
}

// Focus Mode
function toggleFocus(){
    document.querySelector(".app").classList.toggle("focus");
}

// Export HTML
function exportHTML(){
    const blob = new Blob([preview.innerHTML], {type:"text/html"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download="document.html";
    link.click();
}

// Drag & Drop Image
editor.addEventListener("dragover", e=> e.preventDefault());
editor.addEventListener("drop", e=>{
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if(file && file.type.startsWith("image/")){
        const reader = new FileReader();
        reader.onload = function(){
            editor.value += `\n![image](${reader.result})\n`;
            updatePreview();
        }
        reader.readAsDataURL(file);
    }
});

updatePreview();
