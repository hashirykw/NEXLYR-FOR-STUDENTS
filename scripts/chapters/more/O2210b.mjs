import { ax, fig, figs, lb, p, defs, fr, eqs, wx, tr, stp, tab } from "../../chap-kit.mjs";
const code = (t) => `<pre class="cdx"><code>${t}</code></pre>`;
export const algo = { slug: "algorithms", n: "7", title: "Algorithms and problem-solving", time: "55 min", line: "Five standard methods, six checks, and a trace table that finds the mistake.",
  need: ["Name the four stages of the program development life cycle.", "Write a linear search and a bubble sort.", "Choose a validation check and test data.", "Complete a trace table and correct an error."],
  parts: [
    { h: "The life cycle", b: stp([["Analysis.", "What is the problem? Remove detail you do not need (abstraction) and break it into parts (decomposition)."], ["Design.", "Structure diagram, flowchart or pseudocode."], ["Coding.", "Write it and test each part as you go."], ["Testing.", "Run the whole program with planned test data."]]) + p("A computer system is made of <b>sub-systems</b>, and those are made of smaller ones. That is why decomposition works.") + tab(["Flowchart shape", "Means"], [["Rounded box", "Start or stop"], ["Parallelogram", "Input or output"], ["Rectangle", "Process"], ["Diamond", "Decision, with Yes and No"]]) },
    { h: "Totalling, counting, highest", b: code(`Total ← 0
Count ← 0
Highest ← 0
FOR Index ← 1 TO 30
   INPUT Mark
   Total ← Total + Mark
   IF Mark >= 50 THEN
      Count ← Count + 1
   ENDIF
   IF Mark > Highest THEN
      Highest ← Mark
   ENDIF
NEXT Index
Average ← Total / 30
OUTPUT Average, Count, Highest`) + tr("For the <b>lowest</b>, start with a value that is too big, or with the first item. Start at 0 and the lowest will always be 0.") },
    { h: "Linear search", b: code(`Found ← FALSE
Index ← 1
WHILE Found = FALSE AND Index <= 30 DO
   IF Names[Index] = Target THEN
      Found ← TRUE
   ELSE
      Index ← Index + 1
   ENDIF
ENDWHILE
IF Found = TRUE THEN
   OUTPUT "At position ", Index
ELSE
   OUTPUT "Not found"
ENDIF`) + p("It checks each item in turn. The list does not have to be in order.") },
    { h: "Bubble sort", b: code(`Last ← 30
REPEAT
   Swapped ← FALSE
   FOR Index ← 1 TO Last - 1
      IF List[Index] > List[Index + 1] THEN
         Temp ← List[Index]
         List[Index] ← List[Index + 1]
         List[Index + 1] ← Temp
         Swapped ← TRUE
      ENDIF
   NEXT Index
   Last ← Last - 1
UNTIL Swapped = FALSE`) + tab(["Pass over 5, 2, 9, 1", "List after the pass"], [["1", "2, 5, 1, 9"], ["2", "2, 1, 5, 9"], ["3", "1, 2, 5, 9"]]) + tr("Without <b>Temp</b> one of the two values is lost. That line is usually worth a mark.") },
    { h: "Validation and verification", b: tab(["Validation", "Asks", "Example"], [["Range", "Is it between two limits?", "Mark from 0 to 100"], ["Length", "Right number of characters?", "Password of 8"], ["Type", "Right kind of data?", "Age is a whole number"], ["Presence", "Is anything there?", "Name not left empty"], ["Format", "Right pattern?", "AB123"], ["Check digit", "Does the last digit match the rest?", "A barcode"]]) + p("<b>Verification</b> checks that data was copied correctly: a <b>visual check</b>, or <b>double entry</b>, such as typing a new password twice.") + tr("Validation checks that data is <b>sensible</b>, not that it is <b>right</b>. 52 typed in place of 25 passes a range check.") },
    { h: "Test data and trace tables", b: tab(["Kind", "For marks 0 to 100", "Should be"], [["Normal", "56", "Accepted"], ["Abnormal", "−4, \"ten\"", "Rejected"], ["Extreme", "0 and 100", "Accepted"], ["Boundary", "100 and 101, 0 and −1", "One accepted, one rejected"]]) + wx("X ← 1, Y ← 0. WHILE X < 10 DO: Y ← Y + X, X ← X * 2, ENDWHILE. OUTPUT Y. Complete a trace table and give the output.", 4, ["X: 1, 2, 4, 8, 16", "Y: 0, 1, 3, 7, 15", "Stops when X = 16", "Output 15"]) }],
  quiz: [["State a suitable validation check for a phone number that must have 11 digits.", 1, ["Length check"]], ["Explain the difference between validation and verification.", 2, ["Validation checks that data is reasonable and follows rules", "Verification checks that data matches the original"]], ["A program should accept ages from 11 to 16. Give one normal, one abnormal and one pair of boundary test values.", 3, ["Normal: 13", "Abnormal: 30 or \"abc\"", "Boundary: 16 and 17, or 11 and 10"]]],
  cards: [["Four stages of the life cycle?", "Analysis, design, coding, testing.", "Input, process, output, storage."], ["What is abstraction?", "Keeping only the detail that matters.", "Breaking into parts."], ["What is decomposition?", "Breaking a problem into smaller parts.", "Removing detail."], ["Linear search: must the list be sorted?", "No.", "Yes."], ["Why does a swap need Temp?", "To keep one value while the other is copied over it.", "To count swaps."], ["When does a bubble sort stop early?", "After a pass with no swaps.", "After the first swap."], ["Validation check for 1 to 31?", "Range check.", "Length check."], ["Check for a field left empty?", "Presence check.", "Type check."], ["Two verification checks?", "Visual check and double entry.", "Range and length."], ["Extreme data?", "The largest and smallest values that are accepted.", "Values far outside the range."], ["Boundary data?", "A value at the limit and the one just outside it.", "Any wrong value."], ["What is a dry run?", "Working through an algorithm by hand with a trace table.", "Running without data."], ["Flowchart shape for a decision?", "Diamond.", "Rectangle."]] };
export const prog = { slug: "programming", n: "8", title: "Programming", time: "60 min", line: "Variables, loops, arrays, procedures and files, in exam pseudocode with the Python beside it.",
  need: ["Declare variables, constants and arrays.", "Pick the right loop.", "Write a procedure and a function with parameters.", "Read from and write to a file."],
  parts: [
    { h: "Data", b: code(`DECLARE Name : STRING
DECLARE Age : INTEGER
DECLARE Price : REAL
DECLARE Grade : CHAR
DECLARE Paid : BOOLEAN
CONSTANT Tax ← 0.18`) + tab(["Type", "Example"], [["INTEGER", "42"], ["REAL", "3.75"], ["CHAR", "'A'"], ["STRING", "\"0300 1234567\""], ["BOOLEAN", "TRUE"]]) + tr("A phone number is a <b>string</b>. It can start with 0, and nobody adds phone numbers together.") },
    { h: "Selection", b: code(`IF Mark >= 80 THEN
   OUTPUT "A"
ELSE
   IF Mark >= 70 THEN
      OUTPUT "B"
   ELSE
      OUTPUT "Keep going"
   ENDIF
ENDIF

CASE OF Day
   1 : OUTPUT "Monday"
   2 : OUTPUT "Tuesday"
   OTHERWISE OUTPUT "Another day"
ENDCASE`) },
    { h: "Three loops", b: tab(["Loop", "Use when", "Runs at least once?"], [["FOR … NEXT", "You know how many times", "Yes, if the range is not empty"], ["WHILE … DO … ENDWHILE", "You may not need it at all. The test is first", "No"], ["REPEAT … UNTIL", "It must happen once. The test is last", "Yes"]]) + code(`REPEAT
   OUTPUT "Enter a mark from 0 to 100"
   INPUT Mark
UNTIL Mark >= 0 AND Mark <= 100`) + tr("WHILE goes on while the condition is <b>true</b>. REPEAT goes on until it is <b>true</b>. So the two conditions are opposites.") },
    { h: "Operators and strings", b: tab(["Write", "Gives"], [["17 DIV 5", "3, the whole part"], ["17 MOD 5", "2, the remainder"], ["LENGTH(\"Karachi\")", "7"], ["SUBSTRING(\"Karachi\", 1, 3)", "\"Kar\""], ["UCASE(\"ok\")", "\"OK\""], ["ROUND(3.14159, 2)", "3.14"]]) + p("X MOD 2 = 0 tests for an even number. It turns up every year in one form or another.") },
    { h: "Arrays", b: code(`DECLARE Marks : ARRAY[1:30] OF INTEGER
DECLARE Seats : ARRAY[1:5, 1:8] OF BOOLEAN

FOR Row ← 1 TO 5
   FOR Col ← 1 TO 8
      Seats[Row, Col] ← FALSE
   NEXT Col
NEXT Row`) + p("An array keeps many values of the <b>same type</b> under one name, so a loop can reach each of them. A 2D array has rows and columns, and needs one loop inside another.") },
    { h: "Procedures, functions, files", b: code(`PROCEDURE Greet(Name : STRING)
   OUTPUT "Hello ", Name
ENDPROCEDURE

FUNCTION Area(W : REAL, H : REAL) RETURNS REAL
   RETURN W * H
ENDFUNCTION

CALL Greet("Sana")
Size ← Area(4, 2.5)

OPENFILE "names.txt" FOR WRITE
WRITEFILE "names.txt", "Sana"
CLOSEFILE "names.txt"`) + tab(["", "Procedure", "Function"], [["Gives back a value", "No", "Yes, one"], ["Used", "With CALL", "Inside an expression"]]) + tab(["", "Local variable", "Global variable"], [["Can be used", "Only in its own procedure or function", "Anywhere in the program"]]) + tr("Data in variables is lost when the program ends. That is the reason to use a <b>file</b>.") },
    { h: "The same in Python", b: code(`total = 0
for i in range(5):
    mark = int(input("Mark: "))
    while mark &lt; 0 or mark > 100:
        mark = int(input("Again: "))
    total = total + mark
print(round(total / 5, 1))`) + p("In the exam you may answer in pseudocode or in program code. Do not mix the two in one answer. Use sensible names and a comment or two: a program that is easy to read is easy to mark.") }],
  quiz: [["State the output of: OUTPUT 23 DIV 4, 23 MOD 4.", 2, ["5", "3"]], ["Write a function that returns TRUE if a number is even.", 3, ["FUNCTION IsEven(N : INTEGER) RETURNS BOOLEAN", "RETURN (N MOD 2 = 0)", "ENDFUNCTION"]], ["Explain why a REPEAT loop suits input validation.", 2, ["The user must enter a value at least once", "and it is asked for again until it is valid"]]],
  cards: [["Data type for a price?", "REAL", "INTEGER."], ["Data type for a phone number?", "STRING", "INTEGER."], ["29 MOD 6?", "5", "4."], ["29 DIV 6?", "4", "5."], ["Loop that always runs at least once?", "REPEAT … UNTIL", "WHILE."], ["Loop to use when you know the number of times?", "FOR … NEXT", "WHILE."], ["Function or procedure: which returns a value?", "Function.", "Procedure."], ["What is a parameter?", "A value passed to a procedure or function.", "A kind of loop."], ["Local variable: where can it be used?", "Only inside its own routine.", "Anywhere."], ["Why use a constant?", "The value cannot be changed by accident, and is altered in one place.", "It runs faster."], ["Declare an array of 10 names.", "DECLARE Names : ARRAY[1:10] OF STRING", "DECLARE Names : STRING[10]"], ["Why store data in a file?", "It is kept when the program ends.", "It is faster than a variable."], ["Three ways to make code easy to maintain?", "Meaningful names, comments, procedures and functions.", "Short names, no spaces."]] };
export const db = { slug: "databases-and-sql", n: "9", title: "Databases and SQL", time: "35 min", line: "One table, one primary key, and the five words that find what you want.",
  need: ["Describe a table with fields and records.", "Choose data types and a primary key.", "Read, complete and write SQL for one table.", "Say exactly what a query will output."],
  parts: [
    { h: "The table", b: p("This is the table <b>Members</b> of a cricket club. We use it for the whole chapter.") + tab(["MemberID", "Name", "Age", "Fee", "Paid"], [["M01", "Ayesha", "15", "40.00", "TRUE"], ["M02", "Bilal", "17", "55.00", "FALSE"], ["M03", "Hamza", "14", "40.00", "FALSE"], ["M04", "Sana", "16", "55.00", "TRUE"]]) + defs([["Record", "One row: everything about one member."], ["Field", "One column: one fact about every member."], ["Primary key", "A field that is different in every record, so it identifies one record."]]) + tr("Name is a poor primary key. Two people can be called Bilal. <b>MemberID</b> is unique.") },
    { h: "Data types", b: tab(["Field", "Type", "Why"], [["MemberID", "Text", "Letters and digits"], ["Age", "Integer", "Whole number"], ["Fee", "Real", "Has a decimal part"], ["Paid", "Boolean", "Only true or false"], ["JoinDate", "Date", "Can be sorted and compared"]]) },
    { h: "SELECT, FROM, WHERE", b: code(`SELECT Name, Age
FROM Members
WHERE Paid = FALSE AND Age &lt; 16;`) + p("Output: <b>Hamza, 14</b>. Bilal has not paid, but he is 17.") + tab(["Word", "Job"], [["SELECT", "Which fields to show"], ["FROM", "Which table"], ["WHERE", "Which records to keep"], ["AND, OR", "Join two conditions"]]) + tr("Show <b>only</b> the fields in SELECT. Adding the fee because you can see it loses the mark.") },
    { h: "ORDER BY, SUM, COUNT", b: code(`SELECT Name, Fee
FROM Members
ORDER BY Age DESC;`) + p("Output, oldest first: Bilal 55.00, Sana 55.00, Ayesha 40.00, Hamza 40.00. ASC is smallest first, or A to Z.") + code(`SELECT SUM(Fee)
FROM Members
WHERE Paid = TRUE;

SELECT COUNT(MemberID)
FROM Members
WHERE Fee = 55.00;`) + p("Outputs: <b>95.00</b>, then <b>2</b>.") + tr("<b>SUM</b> adds the values. <b>COUNT</b> counts the records. The question \"how many\" always wants COUNT.") },
    { h: "Write one", b: wx("Write an SQL statement to show the names and IDs of members aged 15 or over who have paid, in alphabetical order of name.", 4, ["SELECT Name, MemberID", "FROM Members", "WHERE Age >= 15 AND Paid = TRUE", "ORDER BY Name ASC;"]) + p("Output: Ayesha M01, then Sana M04.") }],
  quiz: [["State why MemberID is a suitable primary key.", 1, ["It is different for every record"]], ["State the output of: SELECT Name FROM Members WHERE Age > 15 OR Paid = FALSE;", 2, ["Bilal, Hamza, Sana", "No other names or fields"]], ["Write an SQL statement to find the total fees that have not been paid.", 3, ["SELECT SUM(Fee)", "FROM Members", "WHERE Paid = FALSE;"]]],
  cards: [["What is a record?", "A row, with all the data about one thing.", "A column."], ["What is a field?", "A column, with one kind of data.", "A row."], ["Purpose of a primary key?", "To identify each record uniquely.", "To lock the table."], ["Which word chooses fields?", "SELECT", "WHERE."], ["Which word chooses records?", "WHERE", "SELECT."], ["Which word names the table?", "FROM", "ORDER BY."], ["ORDER BY Age DESC: who is first?", "The oldest.", "The youngest."], ["SUM or COUNT for \"how many members\"?", "COUNT", "SUM."], ["AND or OR: both conditions must be true?", "AND", "OR."], ["Best data type for a fee of 40.50?", "Real.", "Integer."], ["Best data type for \"has paid\"?", "Boolean.", "Text."]] };
