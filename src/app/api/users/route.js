import db from "@/config/connectdb";

export async function GET(){
    try{
      console.log("GET /api/users called");
      const [rows] = await db.query("select * from users");
      console.log("Users fetched:", rows);
      return Response.json(rows);
    } catch(error) {
      console.error("GET /api/users error:", error);
      return Response.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req){
    try{
     const {username,email,password ,role}=await req.json();
     console.log("POST /api/users: Creating user", username);
     const [rows] = await db.query("insert into users (username,email,password,role) values (?,?,?,?)",[
        username,
        email,
        password,
        role,
      ]);
      return Response.json(rows);
    }catch(error){
      console.error("POST /api/users error:", error);
      return Response.json({ error: error.message }, { status: 500 });
    }
}