if(process.env.NODE_ENV !== "production"){
     require("dotenv").config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const{listingSchema,reviewSchema}=require("./schema.js");
const PORT = 8080;
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const session=require("express-session");
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");

const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const userRouter=require("./routes/user.js");

// Database Connection
async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB");
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

const sessionOptions={
    secret:"mysupersecretcode",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+ 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    }
};
 // Home Route
//   app.get("/", (req, res) => {
//     res.send("<h1>You are home in home page</h1>");
//    });

   app.use(session(sessionOptions));
   app.use(flash());

   app.use(passport.initialize());
   app.use(passport.session());
   passport.use(new LocalStrategy(User.authenticate()));
    passport.serializeUser(User.serializeUser());
    passport.deserializeUser(User.deserializeUser());

   app.use((req,res,next)=>{
     res.locals.success=req.flash("success");
     res.locals.error=req.flash("error");
     res.locals.currUser=req.user;
     next();
   })


//    app.get("/demouser", async (req, res) => {
//      let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student",
//      });
//       let registeredUser = await User.register(fakeUser, "helloworld");
//       res.send(registeredUser);
//     });

   app.use("/listings", listingRouter);
   app.use("/listings/:id/reviews", reviewRouter);
  app.use("/",userRouter);

   const validateListing=(req,res,next)=>{
      let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=> el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else{
        next();
    }
   };


// Page Not Found
app.use((req, res) => {
    res.status(404).send("Page Not Found!");
});
// Error Handling Middleware
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;

    res.status(statusCode).render("listings/error.ejs", { message });
});

// Start Server After DB Connection
main()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at PORT: ${PORT}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });
