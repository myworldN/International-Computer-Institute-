// ============================================
// QUESTION BANK — MODULAR STRUCTURE
// Add new subjects here without changing any code elsewhere.
// ============================================
const QUESTION_BANK = {
  "Computer Fundamentals": {
    "Introduction": [
      { q: "What does CPU stand for?", opts: ["Central Processing Unit", "Computer Personal Unit", "Central Program Unit", "Control Processing Unit"], ans: 0 },
      { q: "Which is a primary storage device?", opts: ["Hard Disk", "RAM", "DVD", "USB Drive"], ans: 1 },
      { q: "Full form of GUI?", opts: ["Graphical User Interface", "General User Interface", "Graphic Utility Interface", "Ground User Input"], ans: 0 },
      { q: "Who is known as father of computer?", opts: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"], ans: 1 },
      { q: "Which generation used vacuum tubes?", opts: ["First", "Second", "Third", "Fourth"], ans: 0 },
    ],
    "Hardware": [
      { q: "Which of the following is an input device?", opts: ["Monitor", "Printer", "Keyboard", "Speaker"], ans: 2 },
      { q: "1 KB = ?", opts: ["1000 Bytes", "1024 Bytes", "100 Bytes", "512 Bytes"], ans: 1 },
      { q: "Motherboard is also known as?", opts: ["Main board", "Chip board", "Base board", "Logic board"], ans: 0 },
    ]
  },
  "MS Word": {
    "Basics": [
      { q: "Shortcut to save a document?", opts: ["Ctrl+P", "Ctrl+S", "Ctrl+D", "Ctrl+O"], ans: 1 },
      { q: "Which extension is used for MS Word 2007+?", opts: [".doc", ".txt", ".docx", ".pdf"], ans: 2 },
      { q: "Shortcut to make text bold?", opts: ["Ctrl+B", "Ctrl+I", "Ctrl+U", "Ctrl+D"], ans: 0 },
      { q: "Which tab contains 'Font' group?", opts: ["Home", "Insert", "View", "Layout"], ans: 0 },
      { q: "Default font in newer MS Word?", opts: ["Arial", "Times New Roman", "Calibri", "Cambria"], ans: 2 },
    ]
  },
  "MS Excel": {
    "Basics": [
      { q: "Which symbol starts a formula in Excel?", opts: ["+", "-", "=", "*"], ans: 2 },
      { q: "Function to sum values?", opts: ["=ADD()", "=TOTAL()", "=SUM()", "=PLUS()"], ans: 2 },
      { q: "Cell reference $A$1 is?", opts: ["Relative", "Absolute", "Mixed", "None"], ans: 1 },
      { q: "Shortcut for autosum?", opts: ["Alt + =", "Ctrl + =", "Shift + =", "Tab + ="], ans: 0 },
    ]
  },
  "Internet": {
    "Basics": [
      { q: "HTTP stands for?", opts: ["HyperText Transfer Protocol", "Hyper Transfer Text Protocol", "High Transfer Text Protocol", "Hyperlink Text Transfer Protocol"], ans: 0 },
      { q: "Which is a web browser?", opts: ["Google", "Yahoo", "Chrome", "Bing"], ans: 2 },
      { q: "Full form of URL?", opts: ["Uniform Resource Locator", "United Resource Locator", "Universal Resource Link", "Uniform Reference Link"], ans: 0 },
    ]
  },
  "HTML": {
    "Basics": [
      { q: "HTML stands for?", opts: ["Hyper Trainer Marking Language", "Hyper Text Markup Language", "Hyper Text Marketing Language", "Hyper Tool Multi Language"], ans: 1 },
      { q: "Which tag creates a hyperlink?", opts: ["<link>", "<a>", "<href>", "<url>"], ans: 1 },
      { q: "Correct HTML tag for largest heading?", opts: ["<h6>", "<heading>", "<h1>", "<head>"], ans: 2 },
    ]
  },
  "CSS": {
    "Basics": [
      { q: "CSS stands for?", opts: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"], ans: 1 },
      { q: "Which property changes text color?", opts: ["font-color", "text-color", "color", "fgcolor"], ans: 2 },
    ]
  },
  "JavaScript": {
    "Basics": [
      { q: "Which company developed JavaScript?", opts: ["Microsoft", "Netscape", "Google", "Apple"], ans: 1 },
      { q: "Correct syntax to write 'Hello' in console?", opts: ["console.log('Hello')", "print('Hello')", "echo 'Hello'", "printf('Hello')"], ans: 0 },
    ]
  },
  "Python": {
    "Basics": [
      { q: "Python is which type of language?", opts: ["Compiled", "Interpreted", "Assembly", "Machine"], ans: 1 },
      { q: "Correct way to print in Python 3?", opts: ["echo('Hi')", "printf('Hi')", "print('Hi')", "puts('Hi')"], ans: 2 },
    ]
  },
  "C Programming": {
    "Basics": [
      { q: "Who developed C language?", opts: ["Dennis Ritchie", "James Gosling", "Bjarne Stroustrup", "Guido van Rossum"], ans: 0 },
      { q: "Extension of C files?", opts: [".cpp", ".c", ".cs", ".ch"], ans: 1 },
    ]
  },
  "Database": {
    "Basics": [
      { q: "SQL stands for?", opts: ["Structured Query Language", "Simple Query Language", "Standard Query Language", "System Query Language"], ans: 0 },
      { q: "Which command retrieves data?", opts: ["GET", "SELECT", "FETCH", "PULL"], ans: 1 },
    ]
  },
  "Cyber Security": {
    "Basics": [
      { q: "What is phishing?", opts: ["Software update", "Fraudulent attempt to obtain information", "Hardware failure", "Network protocol"], ans: 1 },
      { q: "Full form of VPN?", opts: ["Virtual Private Network", "Verified Public Network", "Virtual Public Node", "Verified Private Node"], ans: 0 },
    ]
  },
  "Artificial Intelligence": {
    "Basics": [
      { q: "AI stands for?", opts: ["Automatic Intelligence", "Artificial Intelligence", "Advanced Intelligence", "Applied Intelligence"], ans: 1 },
      { q: "Which is an AI programming language?", opts: ["HTML", "Python", "CSS", "SQL"], ans: 1 },
    ]
  },
  "Computer Networks": {
    "Basics": [
      { q: "LAN stands for?", opts: ["Local Area Network", "Long Area Network", "Line Area Network", "Local Access Node"], ans: 0 },
      { q: "Which device connects two networks?", opts: ["Hub", "Switch", "Router", "Repeater"], ans: 2 },
    ]
  },
  "LibreOffice Calc": {
    "Basics": [
      { q: "LibreOffice Calc is similar to?", opts: ["MS Word", "MS Excel", "MS PowerPoint", "MS Access"], ans: 1 },
      { q: "File extension for Calc?", opts: [".ods", ".odt", ".odp", ".odb"], ans: 0 },
    ]
  },
  "LibreOffice Impress": {
    "Basics": [
      { q: "LibreOffice Impress is similar to?", opts: ["MS Word", "MS Excel", "MS PowerPoint", "MS Access"], ans: 2 },
      { q: "File extension for Impress?", opts: [".ods", ".odt", ".odp", ".odb"], ans: 2 },
    ]
  },
  "MS Office": {
    "General": [
      { q: "Which is NOT part of MS Office?", opts: ["Word", "Excel", "Photoshop", "PowerPoint"], ans: 2 },
      { q: "MS PowerPoint file extension?", opts: [".pptx", ".docx", ".xlsx", ".pdf"], ans: 0 },
    ]
  }
};

// Helper to get all subjects
function getAllSubjects() { return Object.keys(QUESTION_BANK); }
function getChapters(subject) { return QUESTION_BANK[subject] ? Object.keys(QUESTION_BANK[subject]) : []; }
function getQuestions(subject, chapter) {
  if (QUESTION_BANK[subject] && QUESTION_BANK[subject][chapter]) return QUESTION_BANK[subject][chapter];
  return [];
}
function getAllQuestions(subject, chapter = null) {
  if (!QUESTION_BANK[subject]) return [];
  if (chapter) return getQuestions(subject, chapter);
  return Object.values(QUESTION_BANK[subject]).flat();
}
function countAllQuestions() {
  let total = 0;
  Object.values(QUESTION_BANK).forEach(sub => Object.values(sub).forEach(ch => total += ch.length));
  return total;
}
function countAllChapters() {
  let total = 0;
  Object.values(QUESTION_BANK).forEach(sub => total += Object.keys(sub).length);
  return total;
}
