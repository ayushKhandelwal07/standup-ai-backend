import mongoose from "mongoose"


const connectDb = async () => {
        try{
                await mongoose.connect("mongodb://localhost:27017/skillmine")
                console.log("Db connected");
        }catch(err){
                console.log(`Db connection Error : ${err}`);
        }
}

connectDb();

