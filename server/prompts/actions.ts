export const actionPrompts = {
 learn:'Explain this exact object at three levels in lv: basic, intermediate, expert. Include key ideas.',
 diagnose:'Prepare a short two-question diagnostic conversation. o1 has exactly 3 options; o2 has exactly 3 options. res has exactly 3 entries, one for each o1 option. Each contains ranked likely causes with percentage weights (illustrative hypotheses, not measured probabilities) and a check-first instruction. Use supplied answers to refine causes when available.',
 repair:'Give a specific repair plan for the observed problem. Include title, estimated time in minutes, difficulty, tools, a safety callout, numbered procedure and separate tests to verify success. Do not present a diagnosis as certain without evidence.',
 lesson:'Make a lesson for TVET instructors: objectives, timed flow, quick quiz with correct answer indices. The quiz must have exactly 3 options per question in both languages and a valid 0–2 correct index. If moreQuiz is true generate 10 new questions.',
 part:'Explain only this visible part. Keep role to 1–2 short sentences about what it does, suitable for a phone drawer. Do not repeat identification or confidence caveats; scan.confidence already provides that context. Give key specs as [English key, Malay key, value], common faults, teaching tip.',
};
