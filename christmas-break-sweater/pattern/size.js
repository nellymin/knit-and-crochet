// The instructions moved to click-through/. A browser can keep the old project page for a while, and that page still asks for this file.
// So this file sends the old page on: to the instructions, or to the new project page. The ? makes the browser fetch them afresh.
location.replace((/^#(materials|about|moodboard)$/.test(location.hash) ? './?new' : 'click-through/?new') + location.hash);
