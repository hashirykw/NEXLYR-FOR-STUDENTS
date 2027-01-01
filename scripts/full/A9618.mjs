// A Level Computer Science 9618, full-length papers. Every question is our own. Pseudocode, assembly, SQL and Python answers are run by scripts/full/check-more.mjs.
import { fig, tab, T, code, gate, deep } from "./kit.mjs";
const M = 'text-anchor="middle"', c = (t) => `<code>${t}</code>`;
const circ = fig(`${gate("NAND", 210, 80)}${gate("OR", 210, 160)}${gate("XOR", 320, 120)}<path class="wr" d="M40 71H180M40 151H180M70 151V89H180M40 169H180M242 80H262V111H290M242 160H262V129H290M352 120H380"/><circle cx="70" cy="151" r="3.4" class="dt"/>${T(28, 76, "A", `${M} class="b"`)}${T(28, 156, "B", `${M} class="b"`)}${T(28, 174, "C", `${M} class="b"`)}${T(392, 125, "X", `${M} class="b"`)}`, "The circuit for X", "10 50 400 140", 440);
export const ddl = `CREATE TABLE APPOINTMENT (
    AppointmentID CHARACTER(6) NOT NULL,
    PatientID CHARACTER(5),
    DoctorID CHARACTER(4),
    AppDate DATE,
    Fee REAL,
    PRIMARY KEY (AppointmentID),
    FOREIGN KEY (PatientID) REFERENCES PATIENT(PatientID),
    FOREIGN KEY (DoctorID) REFERENCES DOCTOR(DoctorID)
);`, sql = `SELECT DOCTOR.DoctorName, SUM(APPOINTMENT.Fee)
FROM DOCTOR INNER JOIN APPOINTMENT
ON DOCTOR.DoctorID = APPOINTMENT.DoctorID
WHERE APPOINTMENT.AppDate >= '2027-01-01'
GROUP BY DOCTOR.DoctorName;`;
export const asm = [["100", "LDR", "#0"], ["101", "LDX", "120"], ["102", "ADD", "130"], ["103", "STO", "130"], ["104", "INC", "IX"], ["105", "LDD", "131"], ["106", "INC", "ACC"], ["107", "STO", "131"], ["108", "CMP", "#3"], ["109", "JPN", "101"], ["110", "END", ""]];
const P1 = [
  { t: "Representing data", parts: [
    ["(a)(i)", "Write the denary number −77 as an 8-bit two’s complement binary number.", 1, [[1, c("10110011")]], { l: 2 }],
    ["(a)(ii)", "Write the denary number 593 in Binary Coded Decimal (BCD).", 1, [[1, c("0101 1001 0011")]], { l: 1 }],
    ["(a)(iii)", "Convert the hexadecimal number 3E7 to denary.", 1, [[1, "999"]], { l: 1 }],
    ["(b)", `Subtract the second binary number from the first. Show your working.</p><p>${c("01100010 − 00110101")}`, 2, [[1, "Working: borrows shown, or 01100010 + 11001011 with the two’s complement of the second number"], [1, c("00101101")]], { l: 4 }],
    ["(c)", "State the difference between a kibibyte and a kilobyte.", 1, [[1, "A kibibyte is 1024 bytes and a kilobyte is 1000 bytes"]], { l: 1 }],
    ["(d)(i)", "A bitmap image is 2048 pixels wide and 1024 pixels high. Each pixel uses 24 bits. Calculate the size of the image in mebibytes (MiB). Show your working.", 2, [[1, "2048 × 1024 × 24 ÷ 8 = 6 291 456 bytes"], [1, "÷ 1024 ÷ 1024 = 6 MiB"]], { l: 3 }],
    ["(d)(ii)", "Describe how run-length encoding (RLE) compresses an image, and explain why it may not make a photograph smaller.", 3, [[1, "It looks for runs of pixels next to each other with the same colour"], [1, "It stores the colour once, with the number of times that it is repeated"], [1, "In a photograph the colour changes from almost every pixel to the next, so the runs are very short and the counts can even make the file larger"]], { l: 4 }] ] },
  { t: "Databases", s: `<p>A clinic has a relational database with three tables.</p>${code(`PATIENT(PatientID, PatientName, DateOfBirth, Town)
DOCTOR(DoctorID, DoctorName, Room)
APPOINTMENT(AppointmentID, PatientID, DoctorID, AppDate, Fee)`)}`, parts: [
    ["(a)", "Identify the two foreign keys in the database, and state the type of relationship between PATIENT and APPOINTMENT.", 2, [[1, "PatientID and DoctorID in the table APPOINTMENT"], [1, "One-to-many (one patient, many appointments)"]], { l: 3 }],
    ["(b)", "Explain why the database is in Third Normal Form (3NF).", 3, [[1, "There are no repeating groups of attributes"], [1, "There are no partial dependencies: each primary key is a single attribute"], [1, "There are no transitive dependencies: every non-key attribute depends only on the primary key of its table"]], { l: 4 }],
    ["(c)", "Write an SQL script to create the table APPOINTMENT, with its primary key and foreign keys.", 4, [[1, "CREATE TABLE APPOINTMENT, with brackets and a semicolon"], [1, "All five fields with suitable data types"], [1, "PRIMARY KEY (AppointmentID)"], [1, `Both foreign keys with REFERENCES${code(ddl)}`]], { l: 9 }],
    ["(d)", "Write an SQL script to show the name of each doctor and the total of the fees for that doctor’s appointments on or after 1 January 2027.", 4, [[1, "SELECT with DoctorName and SUM(Fee)"], [1, "Both tables joined on DoctorID"], [1, "WHERE with the correct condition on the date"], [1, `GROUP BY DoctorName${code(sql)}`]], { l: 7 }] ] },
  { t: "Networks", parts: [
    ["(a)", "State two benefits of a client–server network when it is compared with a peer-to-peer network.", 2, [[2, "Any two: files are stored in one place, so back-up is easy; security and access rights are controlled centrally; software can be updated from the server; one user’s computer does not slow down when others use its files"]], { l: 3 }],
    ["(b)", "Several computers share one cable in a bus network. Describe how Carrier Sense Multiple Access with Collision Detection (CSMA/CD) works.", 4, [[1, "A computer listens to the cable before it sends"], [1, "If the cable is free it sends the data. If not, it waits"], [1, "It keeps listening while it sends, and if there is a collision it stops and sends a jamming signal"], [1, "Each computer waits for a random time before it tries again"]], { l: 6 }],
    ["(c)", "State two differences between IPv4 and IPv6 addresses.", 2, [[2, "Any two: IPv4 has 32 bits and IPv6 has 128 bits; IPv4 is written in denary and IPv6 in hexadecimal; IPv4 has 4 groups with dots and IPv6 has 8 groups with colons; IPv6 can use :: for groups of zeros"]], { l: 3 }],
    ["(d)", "A college divides its network into subnets. Give two reasons for this.", 2, [[2, "Any two: less traffic in each part, so fewer collisions and less congestion; better security, because a problem stays in one part; easier to manage and extend; it makes better use of the range of IP addresses"]], { l: 3 }] ] },
  { t: "Hardware and logic", parts: [
    ["(a)", "Describe three differences between static RAM (SRAM) and dynamic RAM (DRAM).", 3, [[3, "Any three: SRAM uses flip-flops and DRAM uses capacitors; DRAM must be refreshed and SRAM need not be; SRAM has a faster access time; SRAM is used for cache and DRAM for main memory; DRAM stores more bits on a chip and costs less per bit"]], { l: 4 }],
    ["(b)", "Draw a logic circuit for X = (A NAND B) XOR (B OR C). Use one gate for each logical operation.", 3, [[1, "NAND gate with inputs A and B"], [1, "OR gate with inputs B and C"], [1, `XOR gate that joins both outputs to give X${circ}`]], { l: 7 }],
    ["(c)", `Complete the truth table for X.</p>${tab(["A", "B", "C", "X"], [..."01234567"].map((i) => [...(+i).toString(2).padStart(3, "0"), ""]))}<p>`, 3, [[3, "X, from the top row to the bottom row: 1, 0, 0, 0, 1, 0, 1, 1. 3 marks for 8 correct, 2 marks for 6 or 7, 1 mark for 4 or 5"]]],
    ["(d)", "A laser printer contains a buffer. Explain the purpose of the buffer.", 2, [[1, "The printer is slower than the computer, so the data waits in the buffer until the printer is ready"], [1, "The computer can do other tasks while the printer works"]], { l: 3 }] ] },
  { t: "The processor", parts: [
    ["(a)", "Write the four steps of the fetch stage of the fetch–execute cycle in register transfer notation.", 4, [[1, c("MAR ← [PC]")], [1, c("PC ← [PC] + 1")], [1, c("MDR ← [[MAR]]")], [1, c("CIR ← [MDR]")]], { l: 4 }],
    ["(b)", `The table shows a program in assembly language, and the values in some memory locations. ACC is the accumulator and IX is the index register. LDR #n loads n into IX. LDX uses indexed addressing. CMP compares ACC with a value, and JPN jumps if the last comparison was false.</p>${tab(["Address", "Instruction"], asm.map(([a, o, n]) => [a, c(`${o} ${n}`.trim())]))}${tab(["Address", "120", "121", "122", "130", "131"], [["Data", "5", "12", "7", "0", "0"]])}<p>Trace the program until it ends. Use a table with columns for ACC, IX, address 130 and address 131. Write each new value.`, 5, [[1, "IX: 0, 1, 2, 3"], [1, "Address 130: 0, 5, 17, 24"], [1, "Address 131: 0, 1, 2, 3"], [1, "ACC in the first loop: 5, 5, 0, 1"], [1, "ACC in the second and third loops: 12, 17, 1, 2 and 7, 24, 2, 3, and then the program ends"]], { l: 15 }],
    ["(c)(i)", "The accumulator holds 10110101. Write its contents after the instruction LSR #2 (logical shift right by two places).", 1, [[1, c("00101101")]], { l: 1 }],
    ["(c)(ii)", "The accumulator again holds 10110101. A program must find out if bit 4 is set. Bit 0 is the bit on the right. State the operation and the mask, and the result.", 2, [[1, "AND with 00010000"], [1, "The result is 00010000. It is not zero, so bit 4 is set"]], { l: 2 }],
    ["(d)", "State when, in the fetch–execute cycle, the processor checks for an interrupt.", 1, [[1, "At the end (or at the start) of each cycle"]], { l: 1 }] ] },
  { t: "System software", parts: [
    ["(a)", "Describe two tasks that an operating system does in memory management, and two tasks that it does in process management.", 4, [[2, "Memory, any two: gives memory to programs and takes it back; stops programs from using each other’s memory; uses virtual memory (paging or segmentation); keeps track of free memory"], [2, "Processes, any two: decides which process runs next (scheduling); allows multitasking; lets processes share resources and data; deals with processes that wait for input or output"]], { l: 6 }],
    ["(b)", "A programmer uses dynamic link library (DLL) files. Give two benefits and one drawback of DLL files.", 3, [[2, "Any two benefits: the executable file is smaller; a DLL is loaded only when needed, so less memory is used; many programs can share one DLL; a DLL can be changed without compiling the main program again"], [1, "Any one drawback: the program does not run if a DLL is missing or damaged; a changed DLL may make the program fail; a harmful DLL may be used"]], { l: 4 }],
    ["(c)", "Some languages are partially compiled and partially interpreted. Explain how this lets one program run on many types of computer.", 2, [[1, "The source code is compiled to an intermediate code (bytecode), which does not depend on the machine"], [1, "Each type of computer has its own interpreter (virtual machine) that runs the intermediate code"]], { l: 4 }] ] },
  { t: "Security and ethics", parts: [
    ["(a)", "A form asks for the date of birth of a student. Name one validation check and one verification check that are suitable, and explain why the data can still be wrong after both checks.", 3, [[1, "Validation: a range check, a format check or a presence check"], [1, "Verification: double entry or a visual check"], [1, "Both checks only show that the data is reasonable and was copied correctly. The original date may be false"]], { l: 4 }],
    ["(b)", "Explain the difference between the security of data and the privacy of data.", 2, [[1, "Security protects data from loss, damage and unauthorised access"], [1, "Privacy is a person’s right to decide who can see or use data about them"]], { l: 3 }],
    ["(c)", "A group of students writes a program. They want other people to use it, change it and share it for free. Name a suitable type of software licence, and state one thing that the licence can still ask users to do.", 2, [[1, "Open source (or free software) licence"], [1, "Keep the names of the original authors, or share the changed version under the same licence"]], { l: 3 }],
    ["(d)", "State what spyware does.", 1, [[1, "It records what a user does, such as the keys pressed, and sends this to another person without permission"]], { l: 2 }] ] },
];
// ── Paper 2: pseudocode
const sevens = `DECLARE Num, Count : INTEGER
Count ← 0
INPUT Num
WHILE Num <> 0 DO
    IF Num MOD 7 = 0 THEN
        Count ← Count + 1
    ENDIF
    INPUT Num
ENDWHILE
OUTPUT "Multiples of 7: ", Count`;
const push = `PROCEDURE Push(NewItem : STRING)
    IF TopOfStack = 8 THEN
        OUTPUT "Stack is full"
    ELSE
        TopOfStack ← TopOfStack + 1
        Stack[TopOfStack] ← NewItem
    ENDIF
ENDPROCEDURE`;
const pass = `FUNCTION CheckPassword(Password : STRING) RETURNS BOOLEAN
    DECLARE Index : INTEGER
    DECLARE ThisChar : CHAR
    DECLARE HasDigit, HasUpper : BOOLEAN
    HasDigit ← FALSE
    HasUpper ← FALSE
    IF LENGTH(Password) < 8 THEN
        RETURN FALSE
    ENDIF
    FOR Index ← 1 TO LENGTH(Password)
        ThisChar ← MID(Password, Index, 1)
        IF ThisChar = " " THEN
            RETURN FALSE
        ENDIF
        IF ThisChar >= "0" AND ThisChar <= "9" THEN
            HasDigit ← TRUE
        ENDIF
        IF ThisChar >= "A" AND ThisChar <= "Z" THEN
            HasUpper ← TRUE
        ENDIF
    NEXT Index
    RETURN HasDigit AND HasUpper
ENDFUNCTION`;
const stock = `PROCEDURE LowStock(Limit : INTEGER)
    DECLARE Line, Code : STRING
    DECLARE Quantity, Count : INTEGER
    Count ← 0
    OPENFILE "Stock.txt" FOR READ
    OPENFILE "Order.txt" FOR WRITE
    WHILE NOT EOF("Stock.txt") DO
        READFILE "Stock.txt", Line
        Code ← LEFT(Line, 4)
        Quantity ← STR_TO_NUM(MID(Line, 5, 3))
        IF Quantity < Limit THEN
            WRITEFILE "Order.txt", Code
            Count ← Count + 1
        ENDIF
    ENDWHILE
    CLOSEFILE "Stock.txt"
    CLOSEFILE "Order.txt"
    OUTPUT Count, " products to order"
ENDPROCEDURE`;
const best = `DECLARE Student, Test, Total, BestTotal, BestStudent : INTEGER
BestTotal ← -1
FOR Student ← 1 TO 20
    Total ← 0
    FOR Test ← 1 TO 5
        Total ← Total + Score[Student, Test]
    NEXT Test
    IF Total > BestTotal THEN
        BestTotal ← Total
        BestStudent ← Student
    ENDIF
NEXT Student
OUTPUT "Best student: ", BestStudent
OUTPUT "Average: ", BestTotal / 5`;
const bub = `Last ← 19
REPEAT
    Swapped ← FALSE
    FOR Index ← 1 TO Last
        IF Mark[Index] < Mark[Index + 1] THEN
            Temp ← Mark[Index]
            Mark[Index] ← Mark[Index + 1]
            Mark[Index + 1] ← Temp
            Swapped ← TRUE
        ENDIF
    NEXT Index
    Last ← Last - 1
UNTIL Swapped = FALSE OR Last = 0`;
export const programs = { sevens, push, pass, stock, best, bub };
const P2 = [
  { t: "Types and expressions", parts: [
    ["(a)", `Complete the table with the most suitable data type for each item.</p>${tab(["Item", "Data type"], [["the number of pages in a book", ""], ["the price of a book", ""], ["whether a book is on loan", ""], ["the telephone number of a member", ""]])}<p>`, 4, [[1, "INTEGER"], [1, "REAL"], [1, "BOOLEAN"], [1, "STRING, because a telephone number can start with 0 and is not used in calculations"]]],
    ["(b)", `Evaluate each expression.</p>${tab(["Expression", "Value"], [[c('MID("CAMBRIDGE", 4, 3)'), ""], [c('LENGTH("Exam") * 2 + 7 MOD 4'), ""], [c("INT(17 / 5)"), ""], [c("NOT (5 > 3 AND 2 > 4)"), ""]])}<p>`, 4, [[1, "“BRI”"], [1, "11"], [1, "3"], [1, "TRUE"]]],
    ["(c)", "A program uses the tax rate 0.15 in many places. Give one benefit of storing it as a constant.", 1, [[1, "It is changed in only one place, so mistakes are less likely. Or it cannot be changed by accident while the program runs, or the name makes the code easier to read"]], { l: 2 }] ] },
  { t: "A loop", s: "<p>A program inputs whole numbers, one at a time, until the user enters 0. It counts how many of the numbers are multiples of 7, and then outputs this count. The final 0 is not counted.</p>", parts: [
    ["(a)", "Write pseudocode for this program.", 5, [[1, "Variables declared, and the counter starts at 0"], [1, "A conditional loop that ends when 0 is entered"], [1, "A number is input in each pass, and 0 is not counted"], [1, "MOD used correctly to test for a multiple of 7, and the counter increases"], [1, `Output after the loop${code(sevens)}`]], { l: 12 }],
    ["(b)", "Explain why a count-controlled loop (FOR) is not suitable here.", 1, [[1, "The number of inputs is not known before the loop starts"]], { l: 2 }],
    ["(c)", "State one suitable normal test value and one extreme or abnormal test value for this program, with the reason for each.", 2, [[1, "Normal: such as 14, which should increase the count, or 15, which should not"], [1, "Such as 0 as the first input: the loop must not run, and the output is 0. Or 2.5 or “abc” as abnormal data"]], { l: 3 }] ] },
  { t: "A stack", s: `<p>A program uses a stack of strings. The stack is stored in a global array, ${c("Stack[1:8]")}. The global integer ${c("TopOfStack")} holds the index of the last item added. It is 0 when the stack is empty.</p>`, parts: [
    ["(a)", "The stack is empty. These operations are done in order: push “red”, push “blue”, push “green”, pop, push “pink”, pop, pop. State the item that is on the stack at the end, the value of TopOfStack, and the order in which the items are popped.", 3, [[1, "“red” is the only item on the stack"], [1, "TopOfStack is 1"], [1, "Popped: “green”, “pink”, “blue”"]], { l: 4 }],
    ["(b)", `Write pseudocode for the procedure ${c("Push(NewItem : STRING)")}. It outputs a message if the stack is full.`, 5, [[1, "Procedure heading with the parameter, and ENDPROCEDURE"], [1, "Tests if the stack is full: TopOfStack = 8"], [1, "Outputs a message in that case, and adds nothing"], [1, "Adds 1 to TopOfStack before the item is stored"], [1, `Stores the item at the new index${code(push)}`]], { l: 9 }],
    ["(c)", "Another program uses a queue. Explain why a queue in an array needs two pointers, and why a circular queue is better than a linear queue.", 2, [[1, "Items are added at the rear and removed at the front, so both positions must be known"], [1, "A circular queue uses the empty spaces at the start of the array again"]], { l: 4 }] ] },
  { t: "Checking a password", s: "<p>A password is valid if it has at least 8 characters, has at least one digit, has at least one upper-case letter, and has no spaces.</p>", parts: [
    ["(a)", `Write pseudocode for the function ${c("CheckPassword(Password : STRING)")}. It returns TRUE if the password is valid, and FALSE if it is not.`, 7, [[1, "Function heading with RETURNS BOOLEAN, and ENDFUNCTION"], [1, "Tests the length with LENGTH"], [1, "A loop from 1 to the length of the password"], [1, "Takes one character at a time, such as with MID"], [1, "Tests for a space, and for a digit"], [1, "Tests for an upper-case letter"], [1, `Returns the correct value in all cases${code(pass)}`]], { l: 20 }],
    ["(b)", `Complete the test plan for this function.</p>${tab(["Test data", "Expected result", "Reason for the test"], [["“Lahore2027”", "", ""], ["“Sun5”", "", ""], ["“karachi99”", "", ""]])}<p>`, 3, [[1, "TRUE: normal data that meets all the rules"], [1, "FALSE: fewer than 8 characters"], [1, "FALSE: no upper-case letter"]]],
    ["(c)", "The programmer tests the function with white-box testing. Explain what this means.", 2, [[1, "The tester can see the code"], [1, "Test data is chosen so that every path through the code is tested at least once"]], { l: 3 }] ] },
  { t: "Records and files", s: `<p>A shop keeps data about its products in the text file ${c("Stock.txt")}. Each line holds one product: a 4-character code, and then the quantity as 3 digits. For example, ${c("PN14006")} means that there are 6 items with the code PN14.</p>`, parts: [
    ["(a)", `Write pseudocode to declare a record type ${c("Product")} with fields for the code, the quantity and the price. Then declare an array of 500 of these records.`, 3, [[1, "TYPE Product and ENDTYPE"], [1, "Code : STRING, Quantity : INTEGER, Price : REAL, each with DECLARE"], [1, `${code("TYPE Product\n    DECLARE Code : STRING\n    DECLARE Quantity : INTEGER\n    DECLARE Price : REAL\nENDTYPE\nDECLARE Item : ARRAY[1:500] OF Product")}The array declaration is correct`]], { l: 7 }],
    ["(b)", `Write pseudocode for the procedure ${c("LowStock(Limit : INTEGER)")}. It reads every line of ${c("Stock.txt")}. It writes the code of each product with a quantity below Limit to a new file, ${c("Order.txt")}, one code on each line. Then it outputs the number of codes that it wrote.`, 8, [[1, "Procedure heading with the parameter, and ENDPROCEDURE"], [1, "Opens Stock.txt for READ and Order.txt for WRITE"], [1, "Loops until EOF of Stock.txt"], [1, "Reads one line in each pass"], [1, "Takes out the code and the quantity, and changes the quantity to a number"], [1, "Compares the quantity with Limit, and writes the code to Order.txt"], [1, "Counts the codes, with the counter starting at 0, and outputs the count after the loop"], [1, `Closes both files${code(stock)}`]], { l: 20 }],
    ["(c)", "Explain the difference between opening a file for WRITE and opening it for APPEND.", 2, [[1, "WRITE makes a new file, and an old file with this name loses its data"], [1, "APPEND keeps the old data, and adds new lines at the end"]], { l: 3 }],
    ["(d)", "State one reason for closing a file at the end.", 1, [[1, "It makes sure that all the data is saved, or it lets other programs use the file"]], { l: 1 }] ] },
  { t: "Arrays and sorting", s: `<p>The marks of 20 students in 5 tests are stored in the global array ${c("Score[1:20, 1:5]")} of integers.</p>`, parts: [
    ["(a)", "Write pseudocode that finds the student with the highest total mark. Output the number of this student and the student’s average mark. Assume that no two students have the same total.", 7, [[1, "Outer loop for 20 students"], [1, "Total set to 0 for each student, inside the outer loop"], [1, "Inner loop for 5 tests"], [1, "Adds Score[Student, Test] to the total"], [1, "Compares each total with the highest so far, which starts at a low value"], [1, "Stores the highest total and the number of the student"], [1, `Outputs the student number, and the highest total ÷ 5${code(best)}`]], { l: 15 }],
    ["(b)", `Another array, ${c("Mark[1:20]")}, holds 20 integers. Write pseudocode for an efficient bubble sort that puts the array in descending order. It stops as soon as the array is sorted.`, 5, [[1, "Outer conditional loop that stops when there is no swap"], [1, "Flag set to FALSE before each pass, and to TRUE when a swap is made"], [1, "Inner loop compares neighbours, with the correct range and the correct sign for descending order"], [1, "Correct swap with a temporary variable"], [1, `The inner loop gets shorter by 1 after each pass${code(bub)}`]], { l: 14 }] ] },
  { t: "Developing software", parts: [
    ["(a)", "A structure chart shows that the module MakeBill calls the module FindDiscount. It passes the total cost to FindDiscount, and FindDiscount returns the discount. State what a structure chart shows about a program, and write a pseudocode heading for FindDiscount. Both values are real numbers.", 3, [[1, "It shows how the problem is divided into modules"], [1, "and the parameters that pass between them (and any selection or repetition)"], [1, c("FUNCTION FindDiscount(TotalCost : REAL) RETURNS REAL")]], { l: 4 }],
    ["(b)", "A company needs a new mobile game quickly. The users are not sure what they want. Compare the waterfall model with rapid application development (RAD) for this project, and recommend one.", 4, [[1, "Waterfall: the stages are done in order, and each one is finished before the next"], [1, "so changes are hard, and users see the program only near the end"], [1, "RAD: prototypes are made quickly, and users give feedback on each one"], [1, "RAD is recommended, because the needs are not clear and time is short"]], { l: 6 }],
    ["(c)", "State the three types of maintenance, and give the purpose of each.", 3, [[1, "Corrective: removes errors that are found in use"], [1, "Adaptive: changes the program for new needs, such as a new law or new hardware"], [1, "Perfective: makes the program better, such as faster or easier to use"]], { l: 4 }] ] },
];
// ── Paper 3
const kg = [[0, 1], [1, 1], [1, 1], [0, 1]], K = (L) => `<p><b>Karnaugh map</b></p>${tab(["CD \\ AB", "00", "01", "11", "10"], L)}`;
export const F = (A, B, C, D) => (!A && C) || (B && D) ? 1 : 0;
const gc = ["00", "01", "11", "10"], bit = (s) => [...s].map(Number), kmap = gc.map((cd) => [`<b>${cd}</b>`, ...gc.map((ab) => F(...bit(ab), ...bit(cd)))]);
const node = (x, y, t) => `<circle cx="${x}" cy="${y}" r="15" class="bx"/>${T(x, y + 5, t, `${M} class="b"`)}`;
const net = fig(`<path class="wr" d="M50 110L130 50L250 50L340 110L130 170L50 110M130 50V170M130 170L250 50M"/>`.replace("M\"", "\"") + node(50, 110, "H") + node(130, 50, "A") + node(130, 170, "B") + node(250, 50, "C") + node(340, 110, "G") + T(80, 74, "4", M) + T(78, 152, "2", M) + T(118, 114, "1", M) + T(190, 42, "5", M) + T(204, 118, "8", M) + T(304, 74, "3", M) + T(250, 150, "12", M), "Distances in kilometres", "20 20 350 175", 400);
const P3 = [
  { t: "Floating-point numbers", s: "<p>A computer stores real numbers in normalised floating-point form. It uses 10 bits for the mantissa and 6 bits for the exponent. Both are in two’s complement.</p>", parts: [
    ["(a)", `Calculate the denary value of this number. Show your working.</p>${tab(["Mantissa", "Exponent"], [[c("0101101000"), c("000100")]])}<p>`, 2, [[1, "Exponent = 4, so the binary point moves 4 places: 01011.01000"], [1, "11.25"]], { l: 4 }],
    ["(b)", "Write the denary number −5.75 in this form. Show your working.", 3, [[1, "5.75 = 101.11 in binary, which is 0.10111 × 2^{3}"], [1, `Mantissa: two’s complement of 0101110000 is ${c("1010010000")}`], [1, `Exponent: ${c("000011")}`]], { l: 5 }],
    ["(c)", "The system is changed so that the mantissa has 8 bits and the exponent has 8 bits. State the effect on the range and on the precision.", 2, [[1, "The range is greater, because the exponent has more bits"], [1, "The precision is lower, because the mantissa has fewer bits"]], { l: 3 }],
    ["(d)", "Explain why 0.1 cannot be stored exactly in this form, and describe one problem that this can cause in a program.", 3, [[1, "In binary 0.1 is a recurring fraction, so it has no end"], [1, "It is rounded or cut off to fit the mantissa"], [1, "Small errors build up when many calculations are done, or a test such as IF x = 0.1 can fail"]], { l: 4 }] ] },
  { t: "Data types and files", parts: [
    ["(a)(i)", "Write a pseudocode declaration for an enumerated type Season that can hold the four seasons of the year.", 1, [[1, c("TYPE Season = (Spring, Summer, Autumn, Winter)")]], { l: 2 }],
    ["(a)(ii)", "State what is stored in a variable of a pointer data type.", 1, [[1, "The address of a memory location (that holds data of a stated type)"]], { l: 1 }],
    ["(b)", "Explain the difference between a serial file and a sequential file, and give a suitable use for each.", 3, [[1, "Serial: records are in the order in which they were added. Sequential: records are in order of a key field"], [1, "Serial use: a log of transactions, or a temporary file"], [1, "Sequential use: a payroll or billing file, where almost every record is processed"]], { l: 5 }],
    ["(c)", "A random file has 1000 locations, numbered 0 to 999. The address of a record is found with Key MOD 1000. Give the address for the key 48217, and describe what happens if this location is already used by another record.", 3, [[1, "217"], [1, "This is a collision. The program looks at the next locations until it finds a free one (open hash), or puts the record in an overflow area (closed hash)"], [1, "A search for the record must do the same, until the key is found or an empty location is reached"]], { l: 5 }] ] },
  { t: "Protocols and switching", parts: [
    ["(a)", `Complete the table for the TCP/IP protocol suite.</p>${tab(["Layer", "Purpose, or one protocol"], [["Application", ""], ["", "divides data into packets, and checks that they all arrive"], ["Internet", ""], ["", "sends the data as signals on the local network"]])}<p>`, 4, [[1, "Application: HTTP, FTP, SMTP, POP3 or IMAP, or “gives programs access to the network”"], [1, "Transport"], [1, "Internet: IP, or “adds addresses and sends each packet to its destination”"], [1, "Link (network access)"]]],
    ["(b)", "Compare circuit switching with packet switching for a video file that is sent from one computer to another. Give two points.", 2, [[2, "Any two: circuit switching uses one dedicated path, but packets can take different routes; if a line fails the circuit is lost, but packets can go another way; packets share the lines, so the network is used better; packets must be put back in order; with a circuit the data arrives in order"]], { l: 4 }],
    ["(c)", "Describe how the BitTorrent protocol shares a file between peers.", 2, [[1, "The file is divided into pieces, and a tracker or torrent file shows which peers have them"], [1, "A peer downloads pieces from many other peers at the same time, and uploads the pieces that it already has"]], { l: 4 }] ] },
  { t: "Processors", parts: [
    ["(a)", "Give four differences between RISC and CISC processors.", 4, [[4, "Any four, with both types compared: RISC has fewer instructions; RISC instructions are simple and CISC ones are complex; RISC has a fixed instruction length and CISC a variable one; most RISC instructions take one clock cycle and CISC ones take several; RISC has more general-purpose registers; RISC has fewer addressing modes; pipelining is easier with RISC; RISC uses hard-wired control and CISC microprogrammed control"]], { l: 7 }],
    ["(b)", "A processor has a pipeline with five stages. Each stage takes one clock cycle. Calculate the number of clock cycles for 6 instructions with pipelining and without pipelining.", 2, [[1, "With pipelining: 5 + 5 = 10"], [1, "Without pipelining: 6 × 5 = 30"]], { l: 3 }],
    ["(c)", "A weather model does the same calculation on millions of temperature values. Name a suitable type of parallel processor, and justify your choice.", 2, [[1, "SIMD (single instruction, multiple data), or an array processor"], [1, "The same instruction is done on many data items at the same time"]], { l: 3 }] ] },
  { t: "Boolean algebra and flip-flops", s: "<p>In this question, . means AND, + means OR, and a bar over a letter means NOT.</p>", parts: [
    ["(a)(i)", "A logic circuit has the inputs A, B, C and D. Its output X is 1 for these values of ABCD: 0010, 0011, 0101, 0110, 0111, 1101, 1111. It is 0 for all other values. Draw a Karnaugh map for X.", 2, [[1, "Rows and columns labelled in the order 00, 01, 11, 10"], [1, `All seven 1s in the correct places${K(kmap)}`]], { l: 8 }],
    ["(a)(ii)", "Draw loops round suitable groups of 1s in your map.", 2, [[1, "A group of four: AB = 00 and 01 with CD = 11 and 10"], [1, "A group of four: AB = 01 and 11 with CD = 01 and 11"]]],
    ["(a)(iii)", "Write the simplified expression for X as a sum of products.", 2, [[1, "A̅.C"], [1, "X = A̅.C + B.D"]], { l: 2 }],
    ["(b)", "Use Boolean algebra to simplify NOT(A̅ + B) + A.B. Show each step.", 3, [[1, "De Morgan: NOT(A̅ + B) = A.B̅"], [1, "A.B̅ + A.B = A.(B̅ + B)"], [1, "B̅ + B = 1, so the answer is A"]], { l: 5 }],
    ["(c)", "State the purpose of a flip-flop, and explain one advantage of a JK flip-flop over an SR flip-flop.", 3, [[1, "It stores one bit of data"], [1, "An SR flip-flop has an input combination that is not allowed (S = R = 1, or both 0 in a NAND version), and its output is then not certain"], [1, "A JK flip-flop has no such combination: with J = K = 1 the output changes to its opposite. It also uses a clock, so changes happen at the right time"]], { l: 5 }] ] },
  { t: "Operating systems", s: "<p>Three jobs arrive at the same time, in the order A, B, C. They need 8 ms, 3 ms and 5 ms of processor time.</p>", parts: [
    ["(a)(i)", "Calculate the mean waiting time with first come first served scheduling, and with shortest job first scheduling.", 2, [[1, "First come first served: (0 + 8 + 11) ÷ 3 = 6.3 ms"], [1, "Shortest job first: (0 + 3 + 8) ÷ 3 = 3.7 ms"]], { l: 4 }],
    ["(a)(ii)", "Give one disadvantage of shortest job first.", 1, [[1, "A long job may wait a very long time (starvation), or the length of a job must be known before it runs"]], { l: 2 }],
    ["(b)", "A process can be running, ready or blocked. Describe when a process changes from running to ready, from running to blocked, and from blocked to ready.", 3, [[1, "Running to ready: its time slice ends, or a process with a higher priority arrives"], [1, "Running to blocked: it must wait for an event, such as input or output"], [1, "Blocked to ready: the event is complete"]], { l: 5 }],
    ["(c)", "Describe the difference between paging and segmentation, and explain what is meant by disk thrashing.", 3, [[1, "Pages all have the same fixed size. Segments have different sizes, which match the logical parts of a program"], [1, "Thrashing: pages are moved between memory and disk again and again"], [1, "so the processor spends more time on swapping than on useful work"]], { l: 5 }] ] },
  { t: "Translating a program", parts: [
    ["(a)(i)", `Write this expression in Reverse Polish Notation (RPN): ${c("(a + b) * c − d / 2")}.`, 2, [[1, `${c("a b + c *")} at the start`], [1, c("a b + c * d 2 / −")]], { l: 2 }],
    ["(a)(ii)", "Show how a stack is used to evaluate your RPN expression when a = 3, b = 5, c = 2 and d = 6. Write the contents of the stack after each operation.", 3, [[1, "After +: 8. After *: 16"], [1, "6 and 2 are pushed, and after ÷ the stack holds 16, 3"], [1, "After −: 13"]], { l: 6 }],
    ["(b)", "In a programming language, a variable name is one letter followed by one or two digits. The rules for &lt;letter&gt; and &lt;digit&gt; are already written. Write the rule for &lt;variable&gt; in Backus–Naur Form (BNF), and state if B, K7 and M205 are valid.", 3, [[1, c("&lt;variable&gt; ::= &lt;letter&gt;&lt;digit&gt; | …")], [1, c("… | &lt;letter&gt;&lt;digit&gt;&lt;digit&gt;")], [1, "Only K7 is valid. B has no digit, and M205 has three"]], { l: 5 }] ] },
  { t: "Keeping messages safe", parts: [
    ["(a)", "Ayesha sends a message to Bilal. She adds a digital signature. Explain how the signature is made, and how Bilal uses it to check that the message came from Ayesha and was not changed.", 4, [[1, "A hash function is used on the message to make a digest"], [1, "The digest is encrypted with Ayesha’s private key. This is the digital signature"], [1, "Bilal decrypts the signature with Ayesha’s public key to get the digest"], [1, "He makes his own digest from the message. If both are the same, the message is from Ayesha and was not changed"]], { l: 7 }],
    ["(b)", "Describe how Transport Layer Security (TLS) starts a secure session between a browser and a web server.", 3, [[1, "The browser asks the server to identify itself (handshake), and they agree on the encryption methods"], [1, "The server sends its digital certificate, and the browser checks it with the certificate authority"], [1, "They create a session key, and all further data is encrypted with it"]], { l: 5 }] ] },
  { t: "Finding a route", s: `<p>The graph shows the roads between five places.</p>${net}`, parts: [
    ["(a)", "Use Dijkstra’s algorithm to find the shortest distance from H to G, and the route. Show your working.", 3, [[1, "Working shows the distances from H: B = 2, A = 3, C = 8"], [1, "Shortest distance to G = 11 km"], [1, "Route: H, B, A, C, G"]], { l: 6 }],
    ["(b)", "Explain how the A* algorithm differs from Dijkstra’s algorithm.", 2, [[1, "A* also uses a heuristic: an estimate of the distance from each node to the goal"], [1, "It looks first at the nodes that seem closest to the goal, so it usually checks fewer nodes"]], { l: 4 }] ] },
];
// ── Paper 4: Python answers
export const pyA = `# Question 1
Data = [47, 12, 83, 5, 66, 29, 91, 38, 74, 20]   # 10 integers

def OutputArray():
    for Item in Data:
        print(Item, end=" ")
    print()

def InsertionSort():
    global Data
    for Count in range(1, len(Data)):
        Value = Data[Count]
        Position = Count - 1
        while Position >= 0 and Data[Position] > Value:
            Data[Position + 1] = Data[Position]
            Position = Position - 1
        Data[Position + 1] = Value

def BinarySearch(Lower, Upper, Target):
    if Lower > Upper:
        return -1
    Middle = (Lower + Upper) // 2
    if Data[Middle] == Target:
        return Middle
    elif Data[Middle] < Target:
        return BinarySearch(Middle + 1, Upper, Target)
    else:
        return BinarySearch(Lower, Middle - 1, Target)

OutputArray()
InsertionSort()
OutputArray()
Target = int(input("Number to find: "))
Result = BinarySearch(0, len(Data) - 1, Target)
if Result == -1:
    print("Not found")
else:
    print("Found at index", Result)`;
export const pyB = `# Question 2
class Parcel:
    # private Code : string, Weight : real, Distance : integer
    def __init__(self, PCode, PWeight, PDistance):
        self.__Code = PCode
        self.__Weight = PWeight
        self.__Distance = PDistance

    def GetCode(self):
        return self.__Code

    def GetWeight(self):
        return self.__Weight

    def GetDistance(self):
        return self.__Distance

    def CalculateCost(self):
        return 150 + 40 * self.__Weight + 2 * self.__Distance

class ExpressParcel(Parcel):
    # private HoursLimit : integer
    def __init__(self, PCode, PWeight, PDistance, PHoursLimit):
        super().__init__(PCode, PWeight, PDistance)
        self.__HoursLimit = PHoursLimit

    def CalculateCost(self):
        Cost = super().CalculateCost() * 1.5
        if self.__HoursLimit < 12:
            Cost = Cost + 200
        return Cost

Parcels = []   # 4 elements of type Parcel
Parcels.append(Parcel("KHI01", 2.5, 120))
Parcels.append(ExpressParcel("LHR07", 1.0, 300, 24))
Parcels.append(ExpressParcel("ISB15", 0.5, 90, 6))
Parcels.append(Parcel("MUX22", 8.0, 45))

def FindDearest(Items):
    Highest = Items[0]
    for Item in Items:
        if Item.CalculateCost() > Highest.CalculateCost():
            Highest = Item
    return Highest.GetCode()

for Item in Parcels:
    print(Item.GetCode(), "{:.2f}".format(Item.CalculateCost()))
print("Highest cost:", FindDearest(Parcels))`;
export const jobs = ["Report", "Poster", "Map", "Ticket", "Letter", "Photo", "Form"];
export const pyC = `# Question 3
Queue = ["" for i in range(5)]   # 5 strings
Head = 0
Tail = 0
NumItems = 0

def Enqueue(Item):
    global Tail, NumItems
    if NumItems == 5:
        return False
    Queue[Tail] = Item
    Tail = (Tail + 1) % 5
    NumItems = NumItems + 1
    return True

def Dequeue():
    global Head, NumItems
    if NumItems == 0:
        return "EMPTY"
    Item = Queue[Head]
    Head = (Head + 1) % 5
    NumItems = NumItems - 1
    return Item

def ReadJobs(FileName):
    Refused = 0
    try:
        with open(FileName, "r") as File:
            for Line in File:
                if not Enqueue(Line.strip()):
                    Refused = Refused + 1
        print(Refused, "jobs refused")
    except FileNotFoundError:
        print("The file was not found")

ReadJobs("Jobs.txt")
print(Dequeue())
print(Dequeue())
if Enqueue("Photo"):
    print("Photo added")
while NumItems > 0:
    print(Dequeue())
print(Dequeue())`;
const part = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b) : s.length; if (i < 0 || j < 0) throw new Error("9618 part not found " + a); const q = s.slice(i, j).replace(/\s+$/, "").split("\n"), d = Math.min(...q.filter((l) => l.trim()).map((l) => l.search(/\S/))); return code(q.map((l) => l.slice(d)).join("\n")); };
const P4 = [
  { t: "Sorting and searching", s: `<p>A program stores ten integers in a global array, sorts them, and then searches for one of them.</p><p>The integers are: ${c("47, 12, 83, 5, 66, 29, 91, 38, 74, 20")}</p>`, parts: [
    ["(a)(i)", "Write program code to declare the global array Data, and store the ten integers in it in the order given.", 2, [[1, "Global array (or list) of integers with the name Data"], [1, `All ten values in the correct order${part(pyA, "Data = ", "def OutputArray")}`]]],
    ["(a)(ii)", "Write program code for the procedure OutputArray(). It outputs all the integers in Data on one line, with a space between them.", 2, [[1, "Procedure with a loop over all ten elements"], [1, `All values are output on one line, with spaces${part(pyA, "def OutputArray", "def InsertionSort")}`]]],
    ["(b)(i)", "Write program code for the procedure InsertionSort(). It sorts Data into ascending order with an insertion sort. Do not use a built-in sort function.", 6, [[1, "Procedure heading and end, with Data used globally"], [1, "Outer loop from the second element to the last"], [1, "The current value is stored in a variable"], [1, "Inner loop goes down while the index is not below the first element and the element is greater than the value"], [1, "Elements are moved up by one place in the inner loop"], [1, `The value is stored in the correct place after the inner loop${part(pyA, "def InsertionSort", "def BinarySearch")}`]]],
    ["(b)(ii)", "Write the main program to call OutputArray(), then InsertionSort(), and then OutputArray() again. Write down the output.", 2, [[1, "The three calls are in the correct order"], [1, `Output:${code("47 12 83 5 66 29 91 38 74 20\n5 12 20 29 38 47 66 74 83 91")}`]], { l: 3 }],
    ["(c)(i)", "Write program code for the recursive function BinarySearch(Lower, Upper, Target). It returns the index of Target in Data, or −1 if Target is not there.", 7, [[1, "Function heading with three parameters"], [1, "Base case: returns −1 when Lower is greater than Upper"], [1, "Calculates the middle index with integer division"], [1, "Returns the middle index when the element is equal to Target"], [1, "Recursive call for the upper half, with Middle + 1"], [1, "Recursive call for the lower half, with Middle − 1"], [1, `The result of each recursive call is returned${part(pyA, "def BinarySearch", "OutputArray()\nInsertionSort()")}`]]],
    ["(c)(ii)", "Extend the main program. It inputs an integer, calls BinarySearch(), and outputs the index, or a message if the number is not found.", 2, [[1, "Inputs an integer and calls the function with 0, 9 and the input (or 1 and 10)"], [1, `Two different suitable outputs${part(pyA, "Target = int")}`]]],
    ["(c)(iii)", "Test your program with the input 66, and then with the input 50. Write down the outputs.", 2, [[1, "66: found at index 6 (or position 7 if the array starts at 1)"], [1, "50: not found"]], { l: 2 }] ] },
  { t: "Classes for a parcel service", s: `<p>A parcel service has normal parcels and express parcels. Write an object-oriented program.</p>${tab(["Parcel", ""], [["Code : STRING", "the code of the parcel"], ["Weight : REAL", "in kilograms"], ["Distance : INTEGER", "in kilometres"], ["Constructor()", "takes the three values as parameters and stores them"], ["GetCode(), GetWeight(), GetDistance()", "each returns one attribute"], ["CalculateCost()", "returns the cost in rupees: 150 + 40 × weight + 2 × distance"]])}<p>All the attributes are private.</p>`, parts: [
    ["(a)(i)", "Write program code to declare the class Parcel, with its attributes and its constructor.", 5, [[1, "Class heading and end"], [1, "All three attributes with the correct data types (as comments in Python)"], [1, "The attributes are private"], [1, "Constructor with three parameters"], [1, `The parameters are stored in the attributes${part(pyB, "class Parcel", "    def GetCode")}`]]],
    ["(a)(ii)", "Write program code for the three get methods.", 3, [[1, "One get method with no extra parameter"], [1, "It returns the correct attribute"], [1, `The other two are also correct${part(pyB, "    def GetCode", "    def CalculateCost")}`]]],
    ["(a)(iii)", "Write program code for the method CalculateCost().", 3, [[1, "Method heading, and it returns a value"], [1, "Uses the private attributes of the object"], [1, `The calculation is correct${part(pyB, "    def CalculateCost", "class ExpressParcel")}`]]],
    ["(b)(i)", "The class ExpressParcel inherits from Parcel. It has one more private attribute, HoursLimit, an integer. Write program code to declare the class and its constructor.", 5, [[1, "Class heading shows inheritance from Parcel"], [1, "HoursLimit is a private integer"], [1, "Constructor with four parameters"], [1, "Calls the constructor of the parent class with three of them"], [1, `Stores the fourth in HoursLimit${part(pyB, "class ExpressParcel", "    def CalculateCost(self):\n        Cost")}`]]],
    ["(b)(ii)", "The cost of an express parcel is 1.5 times the normal cost. If HoursLimit is less than 12, 200 rupees more are added. Write program code for the CalculateCost() method of ExpressParcel. It overrides the method of the parent class.", 4, [[1, "Method with the same name as in the parent class"], [1, "Calls the method of the parent class, and multiplies by 1.5"], [1, "Tests HoursLimit < 12 and adds 200"], [1, `Returns the final cost in both cases${part(pyB, "    def CalculateCost(self):\n        Cost", "Parcels = ")}`]]],
    ["(c)(i)", `Write program code to store these four objects in an array.</p>${tab(["Type", "Code", "Weight", "Distance", "HoursLimit"], [["Parcel", "KHI01", "2.5", "120", "–"], ["ExpressParcel", "LHR07", "1.0", "300", "24"], ["ExpressParcel", "ISB15", "0.5", "90", "6"], ["Parcel", "MUX22", "8.0", "45", "–"]])}<p>`, 3, [[1, "An array of type Parcel with four elements"], [1, "Two Parcel objects with the correct values"], [1, `Two ExpressParcel objects with the correct values${part(pyB, "Parcels = ", "def FindDearest")}`]]],
    ["(c)(ii)", "Write program code for the function FindDearest(). It takes the array as a parameter, and returns the code of the parcel with the highest cost. In the main program, output the code and the cost of every parcel, with the cost to 2 decimal places. Then output the result of FindDearest().", 3, [[1, "The function compares the cost of every object, and returns the code of the highest"], [1, "A loop outputs every code and cost to 2 decimal places"], [1, `The result of the function is output${part(pyB, "def FindDearest")}`]]],
    ["(c)(iii)", "Run your program, and write down the output.", 2, [[1, "All four costs are correct"], [1, `The highest is correct${code("KHI01 490.00\nLHR07 1185.00\nISB15 725.00\nMUX22 560.00\nHighest cost: LHR07")}`]], { l: 5 }] ] },
  { t: "A circular queue", s: `<p>A printer keeps its waiting jobs in a circular queue with space for 5 jobs. The names of the jobs are in a text file.</p><p>Before you start, make a text file with the name ${c("Jobs.txt")} that has these seven lines:</p>${code(jobs.join("\n"))}`, parts: [
    ["(a)", "Write program code to declare the global array Queue for 5 strings, and the global variables Head, Tail and NumItems, all with suitable starting values.", 3, [[1, "Global array with space for 5 strings"], [1, "Head and Tail start at the same suitable value, such as 0"], [1, `NumItems starts at 0${part(pyC, "Queue = ", "def Enqueue")}`]]],
    ["(b)", "Write program code for the function Enqueue(). It takes a string as a parameter. If the queue is full, it returns FALSE. If not, it adds the string to the queue and returns TRUE.", 6, [[1, "Function with one parameter, and it returns a Boolean value in both cases"], [1, "Tests if the queue is full, and returns FALSE"], [1, "Stores the string at the index Tail"], [1, "Adds 1 to Tail"], [1, "Tail goes back to the start after the last index"], [1, `Adds 1 to NumItems${part(pyC, "def Enqueue", "def Dequeue")}`]]],
    ["(c)", "Write program code for the function Dequeue(). If the queue is empty, it returns “EMPTY”. If not, it removes the next string from the queue and returns it.", 5, [[1, "Tests if the queue is empty, and returns “EMPTY”"], [1, "Takes the string at the index Head"], [1, "Moves Head by 1, and back to the start after the last index"], [1, "Subtracts 1 from NumItems"], [1, `Returns the string${part(pyC, "def Dequeue", "def ReadJobs")}`]]],
    ["(d)", "Write program code for the procedure ReadJobs(). It takes the name of a text file as a parameter. It reads each line, and adds it to the queue with Enqueue(). It counts the jobs that do not fit, and outputs this number. If the file does not exist, it outputs a message, and the program does not crash.", 6, [[1, "Procedure with the file name as a parameter, and it opens the file for reading"], [1, "Loops until the end of the file"], [1, "Removes the end-of-line character, and calls Enqueue() with the string"], [1, "Uses the value that Enqueue() returns to count the jobs that do not fit"], [1, "Exception handling (try and except or catch) with a suitable message"], [1, `Outputs the count, and closes the file${part(pyC, "def ReadJobs", 'ReadJobs("Jobs.txt")')}`]]],
    ["(e)(i)", "Write the main program. It calls ReadJobs() with “Jobs.txt”, removes two jobs and outputs them, adds the job “Photo”, and then removes and outputs jobs until the queue is empty. Finally it calls Dequeue() once more and outputs the result.", 2, [[1, "ReadJobs() is called first, and then two calls of Dequeue() with their output, and Enqueue(“Photo”)"], [1, `A loop until the queue is empty, and one more call with its output${part(pyC, 'ReadJobs("Jobs.txt")')}`]]],
    ["(e)(ii)", "Run your program, and write down the output.", 2, [[1, "The first lines are correct: 2 jobs refused, Report, Poster"], [1, `All the other lines are correct${code("2 jobs refused\nReport\nPoster\nPhoto added\nMap\nTicket\nLetter\nPhoto\nEMPTY")}`]], { l: 9 }] ] },
];
export default deep({ level: "A", code: "9618", name: "Computer Science", years: "2027 to 2029", sum: "each of the four papers counts for 25%", basis: "Based on Cambridge’s thresholds for 9618 in June 2026 (Papers 12, 22, 32 and 42).", allMax: 300, all: [240, 206, 172, 142, 112, 83], papers: [
  { no: 1, title: "Theory Fundamentals", marks: 75, min: 90, time: "1 hour 30 minutes", est: [48, 42, 34, 27, 20], rules: ["Answer all seven questions.", "You must not use a calculator.", "Show your working."], Q: P1 },
  { no: 2, title: "Fundamental Problem-solving and Programming Skills", marks: 75, min: 120, time: "2 hours", est: [51, 43, 36, 29, 22], rules: ["Answer all seven questions.", "You must not use a calculator.", "Write your answers in pseudocode where a question asks for it. Other correct answers also earn the marks."], Q: P2 },
  { no: 3, title: "Advanced Theory", marks: 75, min: 90, time: "1 hour 30 minutes", est: [49, 42, 35, 29, 22], rules: ["Answer all nine questions.", "You must not use a calculator.", "Show your working."], Q: P3 },
  { no: 4, title: "Practical", marks: 75, min: 150, time: "2 hours 30 minutes", est: [58, 45, 37, 28, 19], rules: ["Answer all three questions.", "You need a computer with Python, Java or Visual Basic. You must not use the internet.", "Save your program after each part, and keep a copy of every output.", "The answers are in Python. A correct program in Java or Visual Basic earns the same marks."], Q: P4 },
] });
