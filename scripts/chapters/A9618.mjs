// A Level Computer Science 9618, chapter by chapter. Original wording, examples and programs by YourExaminer.
import { ax, fig, figs, lb, p, defs, fr, eqs, wx, tr, stp, tab } from "../chap-kit.mjs";
const code = (t) => `<pre class="cdx"><code>${t}</code></pre>`;
const asm = { slug: "assembly-language", n: "4.2 and 4.3", title: "Assembly language and bits", time: "55 min", line: "One accumulator, five ways to find a number, and a mask to read a single bit.",
  need: ["Explain what a two-pass assembler does.", "Use the five addressing modes.", "Trace a program line by line.", "Shift, mask, test and set bits."],
  parts: [
    { h: "Assembly and machine code", b: p("Machine code is binary. Assembly language uses a short word, the <b>opcode</b>, and usually an <b>operand</b>. Each assembly instruction becomes one machine code instruction. An <b>assembler</b> does the change, usually in two passes.") + stp([["Pass 1:", "read each line, remove comments, and put every label in the <b>symbol table</b> with its address."], ["Pass 2:", "replace opcodes with binary, and labels with addresses from the table. Write the object code."]]) + tr("Why two passes? A program may jump <b>forward</b> to a label that has not been read yet. The first pass finds them all.") },
    { h: "Addressing modes", b: p("Say IX holds 2, and memory holds: address 200 = 205, 202 = 9, 205 = 42.") + tab(["Mode", "Instruction", "ACC becomes", "Why"], [["Immediate", "LDM #200", "200", "The number itself"], ["Direct", "LDD 200", "205", "What is in 200"], ["Indirect", "LDI 200", "42", "200 holds 205, so look in 205"], ["Indexed", "LDX 200", "9", "200 + IX = 202, so look in 202"], ["Relative", "a jump or load given as an offset", "depends", "Counted from the current instruction"]]) + tr("The <b>#</b> is the whole difference between \"the number 200\" and \"what is stored at 200\".") },
    { h: "The instructions", b: tab(["Group", "Instructions"], [["Move data", "LDM, LDD, LDI, LDX, LDR #n (into IX), MOV IX, STO"], ["Arithmetic", "ADD, SUB, INC, DEC"], ["Jump", "JMP always. JPE if the compare was true. JPN if it was false"], ["Compare", "CMP, CMI (indirect)"], ["Input and output", "IN and OUT, one character, as its ASCII code"], ["Stop", "END"]]) },
    { h: "Trace one", b: code(`        LDM #0
        STO TOTAL
        LDM #3
        STO COUNT
LOOP:   LDD TOTAL
        ADD COUNT
        STO TOTAL
        LDD COUNT
        DEC ACC
        STO COUNT
        CMP #0
        JPN LOOP
        END`) + tab(["Time round the loop", "TOTAL", "COUNT", "COUNT = 0?"], [["Start", "0", "3", ""], ["1", "3", "2", "False, so jump"], ["2", "5", "1", "False, so jump"], ["3", "6", "0", "True, so go on to END"]]) + p("It adds 3 + 2 + 1. The answer, 6, is left in TOTAL.") + tr("In a trace table write a value only when it <b>changes</b>, one row for each change. Then the examiner can follow you, and can give marks for your method.") },
    { h: "Shifts", b: tab(["Shift", "What fills the gap", "Example"], [["Logical left, LSL #2", "0", "00010110 → 01011000, which is × 4"], ["Logical right, LSR #1", "0", "00010110 → 00001011, which is ÷ 2"], ["Arithmetic right", "Copies of the sign bit", "11110100 → 11111010, so −12 becomes −6"], ["Cyclic left", "The bit that fell off the other end", "10010110 → 00101101"]]) },
    { h: "Masks", b: p("One byte can hold eight on/off facts about a machine. A mask works on the bit you want and leaves the others alone.") + tab(["Aim", "Do", "Mask for bit 3"], [["Test a bit", "AND, then compare", "00001000"], ["Set a bit to 1", "OR", "00001000"], ["Clear a bit to 0", "AND", "11110111"], ["Flip a bit", "XOR", "00001000"]]) + wx("Bit 3 of address SENSOR shows if a door is open. Write instructions that jump to ALARM when it is 1.", 4, ["LDD SENSOR", "AND #B00001000", "CMP #B00001000", "JPE ALARM"]) + tr("Bits are counted from <b>0 on the right</b>. Bit 3 is the fourth from the right, with the value 8.") }],
  quiz: [["State the content of ACC after LDM #B10110110 and then AND #B00001111.", 1, ["00000110"]], ["Explain the difference between direct and indirect addressing.", 2, ["Direct: the operand is the address of the data", "Indirect: the operand is the address that holds the address of the data"]], ["Describe what happens in the first pass of a two-pass assembler.", 3, ["Comments and white space are removed", "Labels are found", "Each label is put in the symbol table with its address"]]],
  cards: [["LDM #n?", "Load the number n into ACC.", "Load what is at address n."], ["LDD 50?", "Load the contents of address 50 into ACC.", "Load the number 50."], ["LDI 50?", "Address 50 holds another address. Load what is there.", "Load the number in 50."], ["LDX 50?", "Load from address 50 + IX.", "Load 50 into IX."], ["LDR #n?", "Load the number n into IX.", "Load into ACC."], ["JPE: when does it jump?", "When the last compare was true.", "When ACC is 0."], ["JPN: when does it jump?", "When the last compare was false.", "When ACC is negative."], ["Which operation tests a bit?", "AND with a mask, then compare.", "OR."], ["Which operation sets a bit?", "OR with a 1 in that place.", "AND."], ["Which operation clears a bit?", "AND with a 0 in that place and 1s elsewhere.", "XOR."], ["LSL #3 multiplies by…", "8, if no 1s are lost.", "3."], ["Arithmetic right shift: what fills the gap?", "Copies of the sign bit.", "0."], ["What is stored in a symbol table?", "Labels and their addresses.", "Opcodes and their meanings."], ["Why two passes?", "Labels may be used before they are defined.", "To check the answer."], ["00110101 XOR 11111111?", "11001010", "00110101."]] };
const algo = { slug: "algorithms-and-recursion", n: "19.1 and 19.2", title: "Algorithms and recursion", time: "60 min", line: "Search, sort, move pointers, and let a routine call itself without getting lost.",
  need: ["Write linear and binary searches, and say when binary works.", "Write a bubble sort and an insertion sort.", "Use stacks, queues, linked lists and binary trees.", "Trace recursion and compare algorithms with Big O."],
  parts: [
    { h: "Searching", b: code(`Low &lt;- 1
High &lt;- 7
Found &lt;- FALSE
WHILE NOT Found AND Low &lt;= High
   Mid &lt;- (Low + High) DIV 2
   IF List[Mid] = Target THEN
      Found &lt;- TRUE
   ELSE
      IF List[Mid] &lt; Target THEN
         Low &lt;- Mid + 1
      ELSE
         High &lt;- Mid - 1
      ENDIF
   ENDIF
ENDWHILE`) + p("Look for 31 in 4, 9, 15, 22, 31, 40, 58.") + tab(["Low", "High", "Mid", "List[Mid]", "Next"], [["1", "7", "4", "22", "Too small, go right"], ["5", "7", "6", "40", "Too big, go left"], ["5", "5", "5", "31", "Found"]]) + tr("A binary search needs the list to be <b>in order</b>. That condition is a mark nearly every time.") },
    { h: "Sorting", b: tab(["", "Bubble sort", "Insertion sort"], [["Idea", "Swap neighbours that are in the wrong order, and repeat", "Take the next item and slide it into place among the sorted ones"], ["Nearly sorted list", "Quick, if you stop after a pass with no swaps", "Very quick"], ["Random list", "Slow", "Slow, but usually faster than bubble"]]) + code(`FOR i &lt;- 2 TO n
   Item &lt;- List[i]
   j &lt;- i - 1
   WHILE j &gt; 0 AND List[j] &gt; Item
      List[j + 1] &lt;- List[j]
      j &lt;- j - 1
   ENDWHILE
   List[j + 1] &lt;- Item
NEXT i`) + tr("In many languages the test <b>j > 0</b> must come first. If List[0] is read before it, the program crashes.") },
    { h: "Structures with pointers", b: tab(["ADT", "Add", "Remove", "Watch for"], [["Stack (last in, first out)", "TopPointer + 1, then store", "Read, then TopPointer − 1", "Full before push, empty before pop"], ["Queue (first in, first out)", "At the rear", "At the front", "Wrap round to the start in a circular queue"], ["Linked list", "Take a free node, set its pointer, then change the one before", "Point past the node, then give it back to the free list", "First node, and a null pointer at the end"], ["Binary tree", "Smaller goes left, larger goes right, until a null pointer", "Not needed in this syllabus", "Finding uses the same path"]]) + p("A <b>graph</b> has nodes joined by edges, which may have weights or a direction. Use it for maps, friends on a network, or links between pages.") + tr("Inserting in a linked list: set the <b>new</b> node's pointer first. Change the old one first and you lose the rest of the list.") },
    { h: "Recursion", b: p("A recursive routine calls itself. It needs three things: a <b>base case</b> that stops it, a <b>general case</b> that calls itself, and a change each time that moves <b>towards</b> the base case.") + code(`FUNCTION Fact(n : INTEGER) RETURNS INTEGER
   IF n = 0 THEN
      RETURN 1
   ELSE
      RETURN n * Fact(n - 1)
   ENDIF
ENDFUNCTION`) + tab(["Call", "Waits for", "Then returns"], [["Fact(3)", "3 × Fact(2)", "6"], ["Fact(2)", "2 × Fact(1)", "2"], ["Fact(1)", "1 × Fact(0)", "1"], ["Fact(0)", "base case", "1"]]) + p("Each call puts its return address and local variables on the <b>stack</b>. When the base case is reached the calls finish in reverse order. This is called <b>unwinding</b>. Too many calls and the stack overflows.") + p("It suits problems that contain smaller copies of themselves, such as walking a tree. A loop often uses less memory.") },
    { h: "Big O", b: tab(["Order", "Name", "Example", "Double the data and…"], [["O(1)", "Constant", "Push on a stack", "no change"], ["O(log n)", "Logarithmic", "Binary search", "one more step"], ["O(n)", "Linear", "Linear search", "twice the steps"], ["O(n²)", "Quadratic", "Bubble and insertion sort, at worst", "four times the steps"]]) + tr("Big O is about how the work <b>grows</b>, not about seconds. Give the worst case unless you are told otherwise.") }],
  quiz: [["State the maximum number of comparisons a binary search makes on 1000 sorted items.", 1, ["10, because 2¹⁰ = 1024"]], ["A recursive function has no base case. Explain what happens when it is called.", 3, ["It keeps calling itself", "Each call adds to the stack", "until the stack overflows and the program stops with an error"]], ["Explain why insertion sort is a good choice for a list that is already nearly in order.", 2, ["Most items are already in place", "so the inner loop hardly runs, and it takes close to n steps"]]],
  cards: [["Condition for a binary search?", "The list must be sorted.", "The list must be short."], ["Binary search: Big O?", "O(log n)", "O(n)."], ["Linear search: Big O?", "O(n)", "O(1)."], ["Bubble sort, worst case?", "O(n²)", "O(n)."], ["Push and pop: Big O?", "O(1)", "O(n)."], ["Stack: which item leaves first?", "The last one in.", "The first one in."], ["Queue: which item leaves first?", "The first one in.", "The last one in."], ["Three features of recursion?", "Base case, general case, and moving towards the base case.", "A loop, a counter, an end."], ["What goes on the stack at each call?", "Return address, parameters and local variables.", "The whole program."], ["What is unwinding?", "Calls returning in reverse order after the base case.", "Starting the recursion again."], ["Fact(4) with Fact(0) = 1?", "24", "10."], ["Binary tree: where does a smaller value go?", "Left.", "Right."], ["Inserting in a linked list: which pointer first?", "The new node's.", "The previous node's."], ["A use for a graph ADT?", "Roads between cities, with distances as weights.", "Drawing a bar chart."], ["Which sort does well on nearly sorted data?", "Insertion sort.", "They all take the same time."]] };
export default { level: "A", code: "9618", name: "Computer Science", chapters: [asm, algo] };
