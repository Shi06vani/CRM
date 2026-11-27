import type { Customer, Lead, Policy, Task } from "./types";
import { addDays, addMonths, todayISO } from "./utils";

/** Demo data, with dates relative to today so the screens always look "live". */
export function buildSeed() {
  const t = todayISO();
  const d = (n: number) => addDays(t, n);
  const yearsAgo = (y: number, dayShift = 0) => addDays(addMonths(t, -12 * y), dayShift);

  const customers: Customer[] = [
    {
      id: "c1", name: "Ramesh Sharma", phone: "9876543210", email: "ramesh.sharma@example.com",
      dob: yearsAgo(46, 0), city: "Jaipur", address: "12, Malviya Nagar", occupation: "Business",
      nominee: "Sunita Sharma (Wife)", createdAt: d(-400),
      family: [
        { id: "f1", name: "Sunita Sharma", relation: "Spouse", dob: yearsAgo(43, 3) },
        { id: "f2", name: "Aarav Sharma", relation: "Son", dob: yearsAgo(24, 40), medical: "" },
        { id: "f3", name: "Kamla Devi", relation: "Mother", dob: yearsAgo(71, 90), medical: "Diabetes" },
      ],
      documents: [
        { id: "d1", name: "aadhaar_ramesh.pdf", kind: "Aadhaar", uploadedAt: d(-400) },
        { id: "d2", name: "pan_ramesh.jpg", kind: "PAN", uploadedAt: d(-400) },
      ],
    },
    {
      id: "c2", name: "Priya Verma", phone: "9812345678", email: "priya.v@example.com",
      dob: yearsAgo(32, 5), city: "Lucknow", occupation: "Teacher", nominee: "Anil Verma (Father)",
      createdAt: d(-300), family: [], documents: [{ id: "d3", name: "aadhaar.pdf", kind: "Aadhaar", uploadedAt: d(-300) }],
    },
    {
      id: "c3", name: "Mohammed Irfan", phone: "9988776655", dob: yearsAgo(38, 120), city: "Hyderabad",
      occupation: "Software Engineer", nominee: "Ayesha (Wife)", createdAt: d(-200),
      family: [
        { id: "f4", name: "Ayesha Irfan", relation: "Spouse", dob: yearsAgo(35, 1) },
        { id: "f5", name: "Zoya Irfan", relation: "Daughter", dob: yearsAgo(6, 60) },
      ],
      documents: [],
    },
    {
      id: "c4", name: "Sukhwinder Singh", phone: "9814098140", dob: yearsAgo(52, 200), city: "Ludhiana",
      occupation: "Transport Business", nominee: "Harpreet Kaur (Wife)", createdAt: d(-500), family: [],
      documents: [{ id: "d4", name: "rc_pb10.pdf", kind: "RC", uploadedAt: d(-500) }],
    },
    {
      id: "c5", name: "Anjali Mehta", phone: "9898989898", dob: yearsAgo(29, 2), city: "Ahmedabad",
      occupation: "Doctor", createdAt: d(-150), family: [], documents: [],
    },
    {
      id: "c6", name: "Vikram Patil", phone: "9822001122", dob: yearsAgo(41, 150), city: "Pune",
      occupation: "Bank Manager", nominee: "Sneha Patil (Wife)", createdAt: d(-600),
      family: [{ id: "f6", name: "Sneha Patil", relation: "Spouse", dob: yearsAgo(39, 6) }],
      documents: [],
    },
    {
      id: "c7", name: "Lakshmi Iyer", phone: "9444012345", dob: yearsAgo(58, 30), city: "Chennai",
      occupation: "Retired", createdAt: d(-700), family: [], documents: [],
    },
    {
      id: "c8", name: "Rahul Gupta", phone: "9711122233", dob: yearsAgo(27, 250), city: "Delhi",
      occupation: "CA", createdAt: d(-90), family: [], documents: [],
    },
  ];

  const p = (x: Partial<Policy> & Pick<Policy, "id" | "customerId" | "type" | "insurer" | "product" | "premium" | "sumInsured" | "endDate">): Policy => ({
    policyNumber: `${x.insurer.replace(/\W/g, "").slice(0, 3).toUpperCase()}/2025/${String(Number(x.id.slice(1)) * 48271).padStart(7, "0")}`,
    paymentMode: "Yearly",
    startDate: addMonths(x.endDate, -12),
    status: "Active",
    renewalStatus: "Pending",
    renewedCount: 0,
    ...x,
  });

  const policies: Policy[] = [
    p({ id: "p1", customerId: "c1", type: "Health", insurer: "Star Health", product: "Family Health Optima", premium: 28500, sumInsured: 1000000, endDate: d(4), renewedCount: 2 }),
    p({ id: "p2", customerId: "c1", type: "Motor", insurer: "ICICI Lombard", product: "Private Car Package", premium: 14200, sumInsured: 650000, endDate: d(21), vehicleNo: "RJ14 CD 4521", ncb: 35, renewedCount: 3 }),
    p({ id: "p3", customerId: "c1", type: "Life", insurer: "LIC", product: "Jeevan Anand", premium: 32000, sumInsured: 1500000, endDate: d(120), startDate: yearsAgo(6) }),
    p({ id: "p4", customerId: "c2", type: "Health", insurer: "Niva Bupa", product: "ReAssure 2.0", premium: 11800, sumInsured: 500000, endDate: d(-6), renewalStatus: "Reminded", renewedCount: 1 }),
    p({ id: "p5", customerId: "c3", type: "Term", insurer: "HDFC Life", product: "Click 2 Protect Super", premium: 18900, sumInsured: 15000000, endDate: d(9), startDate: yearsAgo(3) }),
    p({ id: "p6", customerId: "c3", type: "Health", insurer: "Care Health", product: "Care Supreme", premium: 22400, sumInsured: 1000000, endDate: d(2), renewalStatus: "Quote Sent", renewedCount: 1 }),
    p({ id: "p7", customerId: "c4", type: "Motor", insurer: "Bajaj Allianz", product: "Commercial Vehicle", premium: 41000, sumInsured: 1800000, endDate: d(13), vehicleNo: "PB10 GH 7788", ncb: 20, renewedCount: 4 }),
    p({ id: "p8", customerId: "c4", type: "Motor", insurer: "Digit", product: "Two Wheeler", premium: 2100, sumInsured: 60000, endDate: d(-18), vehicleNo: "PB10 AB 1234", ncb: 50, renewedCount: 2 }),
    p({ id: "p9", customerId: "c5", type: "Health", insurer: "HDFC Ergo", product: "Optima Secure", premium: 9800, sumInsured: 1000000, endDate: d(27) }),
    p({ id: "p10", customerId: "c6", type: "Life", insurer: "SBI Life", product: "Smart Wealth Builder", premium: 5000, paymentMode: "Monthly", sumInsured: 600000, endDate: d(6), startDate: yearsAgo(2) }),
    p({ id: "p11", customerId: "c6", type: "Health", insurer: "Star Health", product: "Comprehensive", premium: 19500, sumInsured: 750000, endDate: d(45), renewedCount: 3 }),
    p({ id: "p12", customerId: "c7", type: "Health", insurer: "Star Health", product: "Senior Citizens Red Carpet", premium: 34000, sumInsured: 500000, endDate: d(55), renewedCount: 5 }),
    p({ id: "p13", customerId: "c7", type: "Life", insurer: "LIC", product: "Jeevan Labh", premium: 24000, sumInsured: 1000000, endDate: d(-45), status: "Active" }),
    p({ id: "p14", customerId: "c8", type: "Term", insurer: "ICICI Prudential", product: "iProtect Smart", premium: 12500, sumInsured: 10000000, endDate: d(210), startDate: d(-155) }),
    p({ id: "p15", customerId: "c2", type: "Motor", insurer: "Tata AIG", product: "Private Car", premium: 9600, sumInsured: 420000, endDate: d(36), vehicleNo: "UP32 KL 9090", ncb: 25, renewedCount: 1 }),
    p({ id: "p16", customerId: "c5", type: "Motor", insurer: "HDFC Ergo", product: "Private Car", premium: 11200, sumInsured: 550000, endDate: d(-2), renewedCount: 1 }),
  ];

  const leads: Lead[] = [
    { id: "l1", name: "Neha Kapoor", phone: "9810011223", type: "Health", budget: 20000, familySize: 4, source: "Referral", stage: "Enquiry", nextFollowUp: d(0), createdAt: d(-1), notes: "Ramesh Sharma ka reference" },
    { id: "l2", name: "Amit Joshi", phone: "9822334455", type: "Term", budget: 15000, familySize: 3, source: "Facebook", stage: "Need Analysis", nextFollowUp: d(1), createdAt: d(-4) },
    { id: "l3", name: "Deepak Yadav", phone: "9935566778", type: "Motor", source: "Call", stage: "Quote Sent", nextFollowUp: d(0), vehicleNo: "UP16 BT 2233", createdAt: d(-3), notes: "Old policy expiry next week" },
    { id: "l4", name: "Kavita Rao", phone: "9845098450", type: "Health", budget: 35000, familySize: 2, source: "Walk-in", stage: "Follow-up", nextFollowUp: d(-1), createdAt: d(-10), notes: "Parents ke liye senior citizen plan" },
    { id: "l5", name: "Sanjay Mishra", phone: "9792233445", type: "Life", budget: 50000, source: "Referral", stage: "Documents Pending", nextFollowUp: d(2), createdAt: d(-14) },
    { id: "l6", name: "Pooja Nair", phone: "9447766554", type: "Health", budget: 12000, familySize: 1, source: "WhatsApp", stage: "Policy Issued", createdAt: d(-20) },
    { id: "l7", name: "Arjun Reddy", phone: "9866554433", type: "Motor", source: "Website", stage: "Lost", createdAt: d(-25), notes: "Cheaper online mil gaya" },
    { id: "l8", name: "Farhan Khan", phone: "9819988776", type: "Term", budget: 20000, familySize: 4, source: "Call", stage: "Enquiry", nextFollowUp: d(3), createdAt: d(0) },
  ];

  const tasks: Task[] = [
    { id: "t1", title: "Ramesh ji ko health renewal ka call", kind: "Call", due: d(0), done: false, relatedTo: "Ramesh Sharma" },
    { id: "t2", title: "Sanjay Mishra se PAN aur photo lena", kind: "Documents", due: d(0), done: false, relatedTo: "Sanjay Mishra" },
    { id: "t3", title: "Kavita Rao ke parents ka medical test", kind: "Medical", due: d(2), done: false, relatedTo: "Kavita Rao" },
    { id: "t4", title: "Priya Verma premium payment follow-up", kind: "Payment", due: d(-1), done: false, relatedTo: "Priya Verma" },
    { id: "t5", title: "Sukhwinder ji ke office visit", kind: "Visit", due: d(4), done: false, relatedTo: "Sukhwinder Singh" },
    { id: "t6", title: "Pooja Nair ko policy copy bhejna", kind: "Documents", due: d(-2), done: true, relatedTo: "Pooja Nair" },
  ];

  return { customers, policies, leads, tasks };
}
