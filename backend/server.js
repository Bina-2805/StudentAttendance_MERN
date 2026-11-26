import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();
const app=express(); app.use(cors()); app.use(express.json());
const PORT=process.env.PORT||5000;
let connected=false;
let students=[
 {_id:"s1",name:"Aarav Kumar",registerNo:"101",department:"CSE"},
 {_id:"s2",name:"Priya Sharma",registerNo:"102",department:"CSE"},
 {_id:"s3",name:"Rahul S",registerNo:"103",department:"IT"}
];
let attendance=[];
const Student=mongoose.model("Student",new mongoose.Schema({
 name:{type:String,required:true},registerNo:{type:String,required:true,unique:true},department:{type:String,required:true}
},{timestamps:true}));
const Record=mongoose.model("Attendance",new mongoose.Schema({
 studentId:String,studentName:String,registerNo:String,date:String,status:{type:String,enum:["Present","Absent"]}
},{timestamps:true}));
app.get("/api/health",(_req,res)=>res.json({status:"ok",database:connected?"MongoDB connected":"Demo mode (memory only)"}));
app.get("/api/students",async(_req,res)=>res.json(connected?await Student.find().sort({registerNo:1}):students));
app.post("/api/students",async(req,res)=>{
 const {name,registerNo,department}=req.body;
 if(!name?.trim()||!registerNo?.trim()||!department?.trim())return res.status(400).json({message:"Complete all fields."});
 try{
  if(connected)return res.status(201).json(await Student.create({name:name.trim(),registerNo:registerNo.trim(),department:department.trim()}));
  if(students.some(s=>s.registerNo.toLowerCase()===registerNo.trim().toLowerCase()))return res.status(409).json({message:"Register number already exists."});
  const s={_id:"s"+Date.now(),name:name.trim(),registerNo:registerNo.trim(),department:department.trim()};students.push(s);return res.status(201).json(s);
 }catch(e){res.status(400).json({message:e.code===11000?"Register number already exists.":e.message});}
});
app.get("/api/attendance",async(req,res)=>{
 const date=req.query.date;
 const all=connected?await Record.find(date?{date}:{}).sort({date:-1,registerNo:1}):attendance;
 res.json(date?all.filter(r=>r.date===date):all);
});
app.post("/api/attendance",async(req,res)=>{
 const {date,records}=req.body;if(!date||!Array.isArray(records))return res.status(400).json({message:"Date and records are required."});
 const rows=records.map(r=>({studentId:String(r.studentId),studentName:String(r.studentName),registerNo:String(r.registerNo),date,status:r.status==="Absent"?"Absent":"Present"}));
 if(connected){await Record.deleteMany({date});await Record.insertMany(rows);}else{attendance=attendance.filter(r=>r.date!==date);attendance.push(...rows.map((r,i)=>({...r,_id:"a"+Date.now()+i})));}
 res.json({message:"Attendance saved.",count:rows.length});
});
async function start(){
 if(process.env.MONGO_URI?.trim()){await mongoose.connect(process.env.MONGO_URI);connected=true;console.log("MongoDB connected.");}
 else console.log("No MONGO_URI: demo mode, records reset on restart.");
 app.listen(PORT,()=>console.log(`Backend ready at http://localhost:${PORT}`));
}
start().catch(e=>{console.error("Startup failed:",e.message);process.exit(1);});
