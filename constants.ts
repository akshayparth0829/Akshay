
import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    category: 'Sales & Growth',
    text: "If you stopped selling today, how long until the pipeline is completely dry?",
    options: [
      { id: 'a1', text: "It's already dry.", weight: 0 },
      { id: 'a2', text: "Less than a month.", weight: 3 },
      { id: 'a3', text: "1 to 3 months.", weight: 7 },
      { id: 'a4', text: "We have reliable, long-term contracts.", weight: 10 },
    ]
  },
  {
    id: 'q2',
    category: 'Operations',
    text: "Could a total stranger run your most critical daily process using only your written documentation?",
    options: [
      { id: 'a1', text: "Documentation? What's that?", weight: 0 },
      { id: 'a2', text: "No, most of it is in my head.", weight: 2 },
      { id: 'a3', text: "Partially, but they'd need to call me every hour.", weight: 6 },
      { id: 'a4', text: "Yes, our SOPs are foolproof.", weight: 10 },
    ]
  },
  {
    id: 'q3',
    category: 'Finance',
    text: "If your biggest customer left tomorrow, what happens to the business?",
    options: [
      { id: 'a1', text: "Game over. We close the doors.", weight: 0 },
      { id: 'a2', text: "Immediate layoffs and panic.", weight: 3 },
      { id: 'a3', text: "It hurts, but we survive easily.", weight: 8 },
      { id: 'a4', text: "We don't have a 'biggest' customer (diversified).", weight: 10 },
    ]
  },
  {
    id: 'q4',
    category: 'Team & Talent',
    text: "Is there one person in the company (including you) whose departure would effectively kill the business?",
    options: [
      { id: 'a1', text: "Yes, and it's me.", weight: 1 },
      { id: 'a2', text: "Yes, we have a 'Linchpin' employee.", weight: 3 },
      { id: 'a3', text: "Not really, most roles are redundant.", weight: 8 },
      { id: 'a4', text: "No, we have zero single points of failure.", weight: 10 },
    ]
  },
  {
    id: 'q5',
    category: 'Finance',
    text: "Do you know your exact net profit margin for the last 30 days?",
    options: [
      { id: 'a1', text: "I have a vague 'feeling' about it.", weight: 0 },
      { id: 'a2', text: "I'll know when my accountant tells me next quarter.", weight: 4 },
      { id: 'a3', text: "Yes, I check it weekly.", weight: 10 },
    ]
  },
  {
    id: 'q6',
    category: 'Sales & Growth',
    text: "Where does your next customer come from?",
    options: [
      { id: 'a1', text: "Luck/Random referrals.", weight: 2 },
      { id: 'a2', text: "Heavy founder-led outbound effort.", weight: 5 },
      { id: 'a3', text: "A predictable, automated lead gen system.", weight: 10 },
    ]
  },
  {
    id: 'q7',
    category: 'Strategy',
    text: "How often are you 'firefighting' instead of working on long-term strategy?",
    options: [
      { id: 'a1', text: "Every single day. All day.", weight: 0 },
      { id: 'a2', text: "Most days, but I get some deep work in.", weight: 4 },
      { id: 'a3', text: "Rarely. My team handles the fires.", weight: 10 },
    ]
  },
  {
    id: 'q8',
    category: 'Operations',
    text: "If you took a 30-day vacation with no internet, what would you return to?",
    options: [
      { id: 'a1', text: "A pile of ashes.", weight: 0 },
      { id: 'a2', text: "Disaster, but repairable.", weight: 3 },
      { id: 'a3', text: "Business as usual, maybe slightly slower.", weight: 8 },
      { id: 'a4', text: "Growth. The team works better without me.", weight: 10 },
    ]
  },
  {
    id: 'q9',
    category: 'Strategy',
    text: "What is your unique competitive advantage that *isn't* 'better service' or 'cheaper price'?",
    options: [
      { id: 'a1', text: "We don't really have one.", weight: 0 },
      { id: 'a2', text: "It's our brand/relationships.", weight: 4 },
      { id: 'a3', text: "A proprietary process or technology.", weight: 10 },
    ]
  },
  {
    id: 'q10',
    category: 'Team & Talent',
    text: "When was the last time you fired someone who was a cultural 'poison' but a high performer?",
    options: [
      { id: 'a1', text: "Never. We need the numbers too much.", weight: 0 },
      { id: 'a2', text: "We've thought about it but haven't acted.", weight: 4 },
      { id: 'a3', text: "We hire and fire for values instantly.", weight: 10 },
    ]
  },
  {
    id: 'q11',
    category: 'Finance',
    text: "How much 'Cash on Hand' do you have in terms of monthly burn?",
    options: [
      { id: 'a1', text: "Less than 1 month.", weight: 0 },
      { id: 'a2', text: "1-3 months.", weight: 4 },
      { id: 'a3', text: "3-6 months.", weight: 8 },
      { id: 'a4', text: "6+ months.", weight: 10 },
    ]
  },
  {
    id: 'q12',
    category: 'Sales & Growth',
    text: "Do you know your Customer Acquisition Cost (CAC) and Lifetime Value (LTV)?",
    options: [
      { id: 'a1', text: "No idea.", weight: 0 },
      { id: 'a2', text: "I have rough estimates.", weight: 5 },
      { id: 'a3', text: "Yes, and the LTV/CAC ratio is tracked monthly.", weight: 10 },
    ]
  }
];
