/* One more "and so on", written on 2 January 2027 before KC saw it, asked once. Judge: compare-code-judge.cjs */
export const COMPARE = [
  ["hours", "en", "Write a bash script that reads a file given as the first argument with lines like: Anna;Sales;7.5 or Ben;Support;8 (name;department;hours). Departments are Sales, Support, HR and so on. Print the total hours per department, the largest total first, as department;hours.", "the second field is the department, also names like IT or 'Customer Care' with a space; decimals added up; largest first", /awk/],
];
