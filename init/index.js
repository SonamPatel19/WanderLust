const mongoose=require("mongoose");
const initData=require("./data.js");
const Listing=require("../models/listing.js");

const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";

main().then(()=>{//TO CALL MAIN  FUNCTION
    console.log("connected to db");
})
.catch((err)=>{
    console.log(err);
});


async function main(){
    await mongoose.connect(MONGO_URL);// connected to mongoose
}


const initDB=async()=>{
    await Listing.deleteMany({});// delete data from database if exist
     initData.data=initData.data.map((obj)=>({...obj,
     owner:"6b11b3f746b9b23f06c29af3"}));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");

};

initDB();