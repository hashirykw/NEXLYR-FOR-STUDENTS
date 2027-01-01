// Computer Science 2210, full-length papers for the 2026 to 2028 syllabus. Every question is our own. The programs are run by scripts/full/check-more.mjs.
import { fig, tab, T, arrow, code, gate } from "./kit.mjs";
const M = 'text-anchor="middle"', c = (t) => `<code>${t}</code>`;
const P1 = [
  { t: "Number systems", s: "<p>A computer stores all data in binary.</p>", parts: [
    ["(a)(i)", "Convert the denary number 183 to 8-bit binary.", 1, [[1, "10110111"]]],
    ["(a)(ii)", "Convert the denary number 183 to hexadecimal.", 1, [[1, "B7"]]],
    ["(b)", "<p>Add these two 8-bit binary numbers. Show your working. Give the answer in binary.</p><p><code>01101110 + 00111011</code></p>", 2, [[1, "Working shows the carries correctly"], [1, "10101001"]], { l: 5 }],
    ["(c)", "Give the 8-bit two’s complement binary for the denary number −45. Show your working.", 2, [[1, "45 is 00101101, then flip the bits: 11010010 (or −128 + 83)"], [1, "Add 1: 11010011"]]],
    ["(d)(i)", "A logical right shift of two places is done on the binary number 10110100. Give the result.", 1, [[1, "00101101"]]],
    ["(d)(ii)", "State the effect of this shift on the denary value of the number.", 1, [[1, "It is divided by 4 (180 becomes 45)"]]],
    ["(e)", "State two uses of hexadecimal in computer science.", 2, [[2, "Any two, 1 mark each: colour codes in HTML; MAC addresses; IPv6 addresses; error codes; memory addresses; assembly language"]]] ] },
  { t: "Images and compression", s: "<p>A student takes a photograph. It is 1024 pixels wide and 512 pixels high. The colour depth is 24 bits.</p>", parts: [
    ["(a)", "Calculate the size of the image file in mebibytes (MiB). Show your working.", 3, [[1, "1024 × 512 × 24 (bits)"], [1, "÷ 8 to change bits to bytes, then ÷ 1024 ÷ 1024"], [1, "1.5 MiB"]]],
    ["(b)", "State what is meant by colour depth.", 1, [[1, "The number of bits used to store the colour of each pixel"]]],
    ["(c)", "The student takes the same photograph again with a higher resolution. State two effects.", 2, [[1, "The image quality is better, or more detail can be seen"], [1, "The file is larger, so it needs more storage and takes longer to send"]]],
    ["(d)", "The student wants to put the photograph on a website. Explain why lossy compression is suitable.", 2, [[1, "It makes the file much smaller, so the page loads faster and uses less bandwidth"], [1, "Some data is lost for ever, but the change is too small for most people to see"]]] ] },
  { t: "Data transmission", s: "<p>A file is sent across the internet in packets.</p>", parts: [
    ["(a)", "Name the three main parts of a packet.", 3, [[1, "(Packet) header"], [1, "Payload"], [1, "Trailer"]]],
    ["(b)", "Describe how packet switching sends the file from one computer to another.", 4, [[1, "The file is broken down into packets"], [1, "Each packet can take a different route, and a router controls the route"], [1, "The packets may arrive out of order"], [1, "When the last packet has arrived, they are put back in the right order"]]],
    ["(c)(i)", "A system uses odd parity. The 7 bits of data are 1011001. State the parity bit.", 1, [[1, "1, because there are four 1s, and the total must be odd"]]],
    ["(c)(ii)", "Another byte passes the parity check, but it still has errors. Explain how this can happen.", 2, [[1, "Two bits (or an even number of bits) changed during transmission"], [1, "So the number of 1s is still odd, and the check does not find the error"]]] ] },
  { t: "The CPU", s: "<p>A computer has a CPU with Von Neumann architecture.</p>", parts: [
    ["(a)", `<p>Complete the table. Write the missing name or the missing role of each register.</p>${tab(["Register", "Role"], [["Program counter (PC)", ""], ["", "Holds the address of the memory location that is about to be read from or written to"], ["Current instruction register (CIR)", ""], ["", "Holds the results of calculations done by the ALU"]])}`, 4, [[1, "PC: holds the address of the next instruction to be fetched"], [1, "Memory address register (MAR)"], [1, "CIR: holds the instruction that is being decoded and executed now"], [1, "Accumulator (ACC)"]], { l: 0 }],
    ["(b)", "Describe the fetch stage of the fetch–decode–execute cycle.", 4, [[1, "The address in the PC is copied to the MAR"], [1, "The address is sent on the address bus to memory (RAM)"], [1, "The instruction at that address is sent on the data bus to the MDR, and then copied to the CIR"], [1, "The PC goes up by 1, so it points to the next instruction"]]],
    ["(c)", "State two changes to a CPU that can make it perform better.", 2, [[2, "Any two, 1 mark each: a higher clock speed; more cores; a larger cache"]]],
    ["(d)", "A washing machine has an embedded system. State what is meant by an embedded system.", 1, [[1, "A computer system inside a larger device that does one dedicated job (or a small set of jobs)"]]] ] },
  { t: "Storage and networks", s: "<p>A student buys a laptop.</p>", parts: [
    ["(a)", "State two differences between RAM and ROM.", 2, [[2, "Any two, 1 mark each: RAM is volatile and ROM is not; RAM can be written to and ROM is read only; RAM holds the programs and data in use and ROM holds the start-up instructions"]]],
    ["(b)", "The laptop has solid-state storage and not a magnetic hard disk. Give two reasons why this is better for a laptop.", 2, [[2, "Any two, 1 mark each: no moving parts, so it is less likely to break if dropped; uses less power, so the battery lasts longer; reads and writes faster; lighter and thinner; makes no noise"]]],
    ["(c)", "The student opens many programs and the RAM becomes full. Describe how virtual memory helps.", 2, [[1, "Pages of data that are not needed now are moved from RAM to secondary storage"], [1, "They are moved back to RAM when they are needed, so more programs can run at the same time"]]],
    ["(d)", "State two differences between a MAC address and an IP address.", 2, [[2, "Any two, 1 mark each: the manufacturer gives the MAC address and the network (router) gives the IP address; a MAC address does not normally change and an IP address can; a MAC address identifies the device and an IP address gives its location on the network; they have different formats"]]] ] },
  { t: "Software", s: "<p>An operating system manages interrupts.</p>", parts: [
    ["(a)(i)", "State what is meant by an interrupt.", 1, [[1, "A signal sent to the CPU to say that something needs its attention"]]],
    ["(a)(ii)", "Give one example of a hardware interrupt.", 1, [[1, "Any one: a key is pressed; the mouse is moved or clicked; a printer has no paper"]]],
    ["(a)(iii)", "Describe what happens when the CPU receives an interrupt with a high priority.", 3, [[1, "The CPU stops the current task and saves its state"], [1, "It runs the interrupt service routine for that interrupt"], [1, "When this is finished, it restores the saved state and goes on with the first task"]]],
    ["(b)", "State two differences between a compiler and an interpreter.", 2, [[2, "Any two, 1 mark each: a compiler translates the whole program at once and an interpreter translates line by line; a compiler makes an executable file and an interpreter does not; a compiler gives a list of all the errors and an interpreter stops at the first error; the interpreter is needed every time the program runs"]]],
    ["(c)", "State one feature of an integrated development environment (IDE).", 1, [[1, "Any one: code editor; run-time environment; translator; error diagnostics; auto-completion; auto-correction; prettyprint"]]] ] },
  { t: "The internet", s: "<p>A student types this address into a web browser:</p><p><code>https://www.example.com/dates.html</code></p>", parts: [
    ["(a)", "Identify the protocol, the domain name and the file name in this URL.", 3, [[1, "Protocol: https"], [1, "Domain name: www.example.com (accept example.com)"], [1, "File name: dates.html"]]],
    ["(b)", "Describe how the web page is found and shown on the student’s screen.", 4, [[1, "The browser sends the domain name to a domain name server (DNS)"], [1, "The DNS finds the matching IP address and sends it back to the browser"], [1, "The browser sends a request to the web server at that IP address"], [1, "The web server sends back the HTML, and the browser renders it as a page"]]],
    ["(c)", "State the difference between a session cookie and a persistent cookie.", 2, [[1, "A session cookie is deleted when the browser is closed"], [1, "A persistent cookie stays on the device until it expires or the user deletes it"]]],
    ["(d)(i)", "Describe what is meant by phishing.", 2, [[1, "A fake message, such as an email, that looks as if it is from a real company"], [1, "It makes the user open a link (or attachment) and give personal data on a fake website"]]],
    ["(d)(ii)", "State one way in which a user can avoid a phishing attack.", 1, [[1, "Any one: check the spelling and tone of the message; check the sender’s address; check the URL before opening a link; do not open links from unknown people"]]] ] },
  { t: "Automated systems", s: "<p>A farmer uses an automated system. It waters a field when the soil is too dry.</p>", parts: [
    ["(a)", "Describe how the system uses a sensor, a microprocessor and an actuator to keep the soil moist.", 5, [[1, "A moisture sensor sends readings to the microprocessor all the time"], [1, "The data is changed from analogue to digital"], [1, "The microprocessor compares each reading with a stored value"], [1, "If the reading is below the stored value, it sends a signal to an actuator, which opens a valve or starts a pump. If not, the water is off"], [1, "The process repeats (continuously)"]]],
    ["(b)", "State one disadvantage of this system for the farmer.", 1, [[1, "Any one: it costs a lot to buy or set up; it needs maintenance; it stops if the power fails; a faulty sensor can waste water or damage the crop"]]],
    ["(c)", "The farmer also uses an expert system to identify plant diseases. Name two parts of an expert system.", 2, [[2, "Any two, 1 mark each: knowledge base; rule base; inference engine; (user) interface"]]] ] },
];
// ── Paper 2
const bad = `DECLARE Temp, Total, Lowest : REAL
DECLARE Count : INTEGER
Total ← 1
Lowest ← 1000
FOR Count ← 1 TO 10
    INPUT Temp
    Total ← Total * Temp
    IF Temp > Lowest
      THEN
        Lowest ← Temp
    ENDIF
NEXT Count
OUTPUT "Average ", Lowest / 10
OUTPUT "Lowest ", Lowest`;
const good = bad.replace("Total ← 1", "Total ← 0").replace("Total * Temp", "Total + Temp").replace("Temp > Lowest", "Temp < Lowest").replace("Lowest / 10", "Total / 10");
const digits = `INPUT N
Total ← 0
WHILE N > 0 DO
    Digit ← MOD(N, 10)
    Total ← Total + Digit
    N ← DIV(N, 10)
ENDWHILE
OUTPUT Total`;
const count = `FUNCTION CountLetter(Word : STRING, Letter : CHAR) RETURNS INTEGER
    DECLARE Index, Count : INTEGER
    Count ← 0
    FOR Index ← 1 TO LENGTH(Word)
        IF SUBSTRING(Word, Index, 1) = Letter
          THEN
            Count ← Count + 1
        ENDIF
    NEXT Index
    RETURN Count
ENDFUNCTION`;
const gaps = ["FALSE", ">", "Number[Index + 1]", "TRUE"];
const sortGap = `Last ← 5
REPEAT
    Swapped ← ‹1›
    FOR Index ← 1 TO Last
        IF Number[Index] ‹2› Number[Index + 1]
          THEN
            Temp ← Number[Index]
            Number[Index] ← ‹3›
            Number[Index + 1] ← Temp
            Swapped ← ‹4›
        ENDIF
    NEXT Index
    Last ← Last - 1
UNTIL Swapped = FALSE`;
const sort = sortGap.replace(/‹(\d)›/g, (_, k) => gaps[k - 1]);
const swim = `CONSTANT Swimmers ← 30
CONSTANT Races ← 5
DECLARE Swimmer, Race, UnderSixty, FastestSwimmer : INTEGER
DECLARE Total, Best, Average, FastestTime : REAL
UnderSixty ← 0
FastestSwimmer ← 1
FastestTime ← 1000
// take each swimmer in turn
FOR Swimmer ← 1 TO Swimmers
    Total ← 0
    Best ← 1000
    // enter and check the five times
    FOR Race ← 1 TO Races
        OUTPUT "Time of ", SwimmerName[Swimmer], " in race ", Race
        INPUT RaceTime[Swimmer, Race]
        WHILE RaceTime[Swimmer, Race] < 20 OR RaceTime[Swimmer, Race] > 200 DO
            OUTPUT "The time must be from 20 to 200 seconds. Enter it again"
            INPUT RaceTime[Swimmer, Race]
        ENDWHILE
        Total ← Total + RaceTime[Swimmer, Race]
        IF RaceTime[Swimmer, Race] < Best
          THEN
            Best ← RaceTime[Swimmer, Race]
        ENDIF
    NEXT Race
    // results for this swimmer
    Average ← Total / Races
    OUTPUT SwimmerName[Swimmer], " best ", Best, " average ", ROUND(Average, 2)
    IF Average < 60
      THEN
        UnderSixty ← UnderSixty + 1
    ENDIF
    IF Best < FastestTime
      THEN
        FastestTime ← Best
        FastestSwimmer ← Swimmer
    ENDIF
NEXT Swimmer
// results for the whole club
OUTPUT "Swimmers with an average under 60 seconds: ", UnderSixty
OUTPUT "Fastest: ", SwimmerName[FastestSwimmer], " with ", FastestTime, " seconds"`;
export const programs = { good, digits, count, sort, swim };
const box = (x, y, t, w = 150) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" class="bx"/>${T(x, y + 5, t, M)}`, io = (x, y, t, w = 130) => `<path class="bx" d="M${x - w / 2 + 10} ${y - 15}H${x + w / 2 + 10}L${x + w / 2 - 10} ${y + 15}H${x - w / 2 - 10}Z"/>${T(x, y + 5, t, M)}`, term = (x, y, t) => `<rect x="${x - 45}" y="${y - 14}" width="90" height="28" rx="14" class="bx"/>${T(x, y + 5, t, M)}`;
const flow = fig(`${arrow(130, 34, 130, 51)}${arrow(130, 81, 130, 98)}${arrow(130, 128, 130, 150)}${arrow(130, 206, 130, 229)}${arrow(130, 259, 130, 276)}${arrow(130, 306, 130, 323)}<path class="wr" d="M130 353V372H20V139H122"/>${arrow(112, 139, 130, 139)}${arrow(190, 178, 265, 178)}${arrow(330, 193, 330, 226)}${term(130, 20, "START")}${io(130, 66, "INPUT N")}${box(130, 113, "Total ← 0")}<path class="bx" d="M130 150L190 178L130 206L70 178Z"/>${T(130, 183, "Is N > 0?", M)}${T(142, 222, "Yes")}${T(206, 170, "No")}${box(130, 244, "Digit ← MOD(N, 10)")}${box(130, 291, "Total ← Total + Digit")}${box(130, 338, "N ← DIV(N, 10)")}${io(330, 178, "OUTPUT Total", 110)}${term(330, 240, "STOP")}`, "Fig. 4.1", "10 0 400 380", 480);
const circ = fig(`${gate("NOT", 130, 89)}${gate("AND", 220, 80)}${gate("XOR", 220, 160)}${gate("OR", 320, 120)}<path class="wr" d="M40 71H190M40 151H190M70 151V89H100M162 89H190M40 169H190M252 80H270V111H290M252 160H270V129H290M352 120H380"/><circle cx="70" cy="151" r="3.4" class="dt"/>${T(28, 76, "A", `${M} class="b"`)}${T(28, 156, "B", `${M} class="b"`)}${T(28, 174, "C", `${M} class="b"`)}${T(392, 125, "X", `${M} class="b"`)}`, "The circuit for X", "10 50 400 140", 460);
const P2 = [
  { t: "Program development", parts: [
    ["(a)", "<p>Name the stage of the program development life cycle described by each statement.</p><ul><li>The problem is broken into parts and its needs are found out.</li><li>The program is written and then tested as each part is made.</li><li>Flowcharts and pseudocode are drawn and written.</li></ul>", 3, [[1, "Analysis"], [1, "Coding"], [1, "Design"]]],
    ["(b)", "Name one tool, apart from flowcharts and pseudocode, that is used to design a solution.", 1, [[1, "Structure diagram"]]] ] },
  { t: "Validation and testing", s: "<p>A program stores the age of each student who joins a club. The age must be a whole number from 11 to 18 inclusive.</p>", parts: [
    ["(a)", "Name the validation check that makes sure the age is from 11 to 18.", 1, [[1, "Range check"]]],
    ["(b)", `<p>Complete the table with one example of each type of test data for the age.</p>${tab(["Type of test data", "Example", "Accepted or rejected?"], [["Normal", "", ""], ["Abnormal", "", ""], ["Extreme", "", ""], ["Boundary, just outside the range", "", ""]])}`, 4, [[1, "Normal: any whole number from 11 to 18, such as 14, accepted"], [1, "Abnormal: such as 50, −3 or “ten”, rejected"], [1, "Extreme: 11 or 18, accepted"], [1, "Boundary: 10 or 19, rejected"]], { l: 0 }],
    ["(c)", "State the difference between validation and verification.", 2, [[1, "Validation checks that data is sensible or follows the rules"], [1, "Verification checks that data has been copied or entered without a change"]]],
    ["(d)", "Name one method of verification.", 1, [[1, "Double-entry check, or visual check"]]] ] },
  { t: "Finding errors", s: `<p>This algorithm should input ten temperatures, and then output their average and the lowest one.</p>${code(bad, 1)}`, parts: [
    ["(a)", "There are four errors. Give the line number of each error, and write the correct line.", 4, [[1, `Line 03: ${c("Total ← 0")}`], [1, `Line 07: ${c("Total ← Total + Temp")}`], [1, `Line 08: ${c("IF Temp &lt; Lowest")}`], [1, `Line 13: ${c('OUTPUT "Average ", Total / 10')}`]]],
    ["(b)", "Describe how to change the corrected algorithm so that it also counts and outputs how many of the temperatures are below zero. You can write pseudocode.", 4, [[1, `Set a new counter to 0 before the loop: ${c("BelowZero ← 0")}`], [1, `Inside the loop, test the temperature: ${c("IF Temp &lt; 0")}`], [1, `Add 1 when the test is true: ${c("BelowZero ← BelowZero + 1")}`], [1, `Output the counter after the loop: ${c('OUTPUT "Below zero ", BelowZero')}`]]] ] },
  { t: "Trace table", s: `<p>Fig. 4.1 is a flowchart. ${c("MOD")} gives the remainder of a division, and ${c("DIV")} gives the whole-number part.</p>${flow}`, parts: [
    ["(a)", `<p>Complete the trace table for the input 4729.</p>${tab(["N", "Total", "Digit", "OUTPUT"], [["4729", "0", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]])}`, 5, [[1, "Digit column: 9, 2, 7, 4"], [2, "Total column: 0, 9, 11, 18, 22. Give 1 mark if there is one mistake"], [1, "N column: 4729, 472, 47, 4, 0"], [1, "Output: 22, and only once"]], { l: 0 }],
    ["(b)", "State the purpose of the algorithm.", 1, [[1, "It adds the digits of a whole number"]]],
    ["(c)", "Explain how to change the flowchart so that it also outputs how many digits the number has.", 2, [[1, "Add a counter that is set to 0 before the loop, and add 1 to it inside the loop"], [1, "Output the counter after the loop (next to the output of Total)"]]] ] },
  { t: "Strings and functions", s: `<p>A program runs this line:</p>${code('Subject ← "Computer Science"')}<p>The first character of a string is at position 1.</p>`, parts: [
    ["(a)(i)", `Give the value of ${c("LENGTH(Subject)")}.`, 1, [[1, "16"]]],
    ["(a)(ii)", `Give the value of ${c("SUBSTRING(Subject, 10, 7)")}.`, 1, [[1, "Science"]]],
    ["(a)(iii)", `Give the value of ${c("UCASE(SUBSTRING(Subject, 1, 4))")}.`, 1, [[1, "COMP"]]],
    ["(b)", `Write pseudocode for a function ${c("CountLetter")}. It takes a string ${c("Word")} and a character ${c("Letter")} as parameters. It returns how many times the letter appears in the word.`, 5, [[1, "Function header with the two parameters and the return type"], [1, "Counter set to 0"], [1, "Loop from 1 to the length of the word"], [1, "Compares one character with the letter, and adds 1 when they match"], [1, `Returns the counter after the loop, and ends the function${code(count)}`]], { l: 12 }] ] },
  { t: "Sorting and searching", s: `<p>The array ${c("Number")} holds six integers.</p>${tab(["Index", "1", "2", "3", "4", "5", "6"], [["Number", "7", "3", "9", "2", "5", "1"]])}`, parts: [
    ["(a)", "A bubble sort puts the numbers in ascending order. Write the contents of the array after the first pass.", 2, [[2, "3, 7, 2, 5, 1, 9. Give 1 mark if 9 is in the last place and there is one mistake"]]],
    ["(b)", `<p>Complete the four gaps in this bubble sort.</p>${code(sortGap)}`, 4, [[1, `(1) ${c("FALSE")}`], [1, `(2) ${c("&gt;")}`], [1, `(3) ${c("Number[Index + 1]")}`], [1, `(4) ${c("TRUE")}`]]],
    ["(c)", "Describe how a linear search finds a value in an array.", 2, [[1, "It starts at the first element and compares each element in turn with the value"], [1, "It stops when the value is found, or when the end of the array is reached"]]] ] },
  { t: "Databases", s: `<p>A library has a database table called ${c("Book")}. All the records are shown.</p>${tab(["BookID", "Title", "Subject", "Copies", "OnLoan"], [["B101", "Rivers of Asia", "Geography", "6", "TRUE"], ["B102", "Light and Lenses", "Physics", "4", "FALSE"], ["B103", "Maps for Beginners", "Geography", "3", "FALSE"], ["B104", "Forces Explained", "Physics", "9", "TRUE"], ["B105", "The Silk Road", "History", "5", "TRUE"]])}`, parts: [
    ["(a)", "State the field that is best for the primary key. Give a reason.", 2, [[1, "BookID"], [1, "It is unique for every record"]]],
    ["(b)", `State the best data type for ${c("OnLoan")}.`, 1, [[1, "Boolean"]]],
    ["(c)", `<p>Give the output of this SQL statement.</p>${code("SELECT Title, Copies\nFROM Book\nWHERE Copies > 4\nORDER BY Title;")}`, 2, [[1, "The three correct records, with both fields and no others: Forces Explained 9, Rivers of Asia 6, The Silk Road 5"], [1, "In this order, A to Z by title"]]],
    ["(d)", "Write an SQL statement to find the total number of copies of Geography books.", 3, [[1, c("SELECT SUM(Copies)")], [1, c("FROM Book")], [1, `${c("WHERE Subject = 'Geography';")} The result is 9`]]] ] },
  { t: "Boolean logic", s: "<p>X = (A AND NOT B) OR (B XOR C)</p>", parts: [
    ["(a)", "Draw a logic circuit for this expression. Each gate has at most two inputs. Do not simplify the expression.", 4, [[1, "NOT gate on input B"], [1, "AND gate with inputs A and NOT B"], [1, "XOR gate with inputs B and C"], [1, `OR gate that joins the two outputs and gives X${circ}`]], { l: 10 }],
    ["(b)", `<p>Complete the truth table.</p>${tab(["A", "B", "C", "X"], [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n >> 2, (n >> 1) & 1, n & 1, ""]))}`, 4, [[4, "X from top to bottom: 0, 1, 1, 0, 1, 1, 1, 0. Give 1 mark for each correct pair of rows"]], { l: 0 }] ] },
  { t: "Scenario", s: `<p>A swimming club has 30 swimmers. Each swimmer swims in 5 races.</p><p>The one-dimensional (1D) array ${c("SwimmerName[]")} holds the names of the swimmers. It already has its data. The two-dimensional (2D) array ${c("RaceTime[]")} will hold the time of each swimmer in each race, in seconds. The position of a swimmer is the same in both arrays.</p>`, parts: [
    ["", `<p>Write a program that meets these needs:</p><ul><li>The user enters the five times of every swimmer. Each time is stored in ${c("RaceTime[]")}.</li><li>A time is accepted only if it is from 20 to 200 seconds inclusive.</li><li>The best time and the average time of each swimmer are found. They are output with the swimmer’s name. The average is rounded to two decimal places.</li><li>The number of swimmers with an average under 60 seconds is counted and output.</li><li>The name of the swimmer with the fastest single time in the club is output, with that time.</li></ul><p>You must use pseudocode or program code, and add comments to explain how your code works. You do not need to declare the two arrays. Assume that no two swimmers share the fastest time.</p>`, 15, [
      [1, "Outer loop for 30 swimmers"], [1, "Inner loop for 5 races"], [1, "Prompt and input of a time, stored in the correct place in the 2D array"], [1, "Checks the time against both limits, 20 and 200"], [1, "Loop that asks again until the time is accepted, with an error message"], [1, "Running total, set to 0 again for each swimmer"], [1, "Best time, set to a high value (or the first time) again for each swimmer"], [1, "Lower time found with a correct comparison"], [1, "Average worked out as total ÷ 5"], [1, "Name, best and average output for each swimmer, and the average rounded to two decimal places"], [1, "Counter set to 0, and 1 added when the average is under 60"], [1, "Fastest time in the club found, and the position of that swimmer kept"], [1, "Count, name and fastest time output after the loops, with clear messages"], [1, "Sensible names for variables, and constants for the sizes or clear layout"], [1, `Comments that explain the code. One full answer:${code(swim)}`]], { l: 40 }] ] },
];
export default { level: "O", code: "2210", name: "Computer Science", years: "2026 to 2028", sum: "each paper is 50%", basis: "It is based on Cambridge’s real thresholds for Computer Science in June 2026. Students have not sat this paper in an exam hall, so use it as a guide.", allMax: 150, all: [119, 93, 67, 44, 36, 29], papers: [
  { no: 1, title: "Computer Systems", marks: 75, min: 105, time: "1 hour 45 minutes", est: [46, 34, 23, 19, 15], rules: ["Answer every question.", "You cannot use a calculator.", "Show your working. Do not use brand names in your answers."], Q: P1 },
  { no: 2, title: "Algorithms, Programming and Logic", marks: 75, min: 105, time: "1 hour 45 minutes", est: [47, 33, 21, 17, 14], rules: ["Answer every question.", "You cannot use a calculator.", "The last question is worth 15 marks. Leave about 30 minutes for it.", "In the last question you can use pseudocode, Python, Visual Basic or Java."], Q: P2 },
] };
