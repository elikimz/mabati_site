import { appPromise } from "../server/_core/index";

export default async function handler(req: any, res: any) {
  try {
    const { app } = await appPromise;
    return app(req, res);


    

    
  } catch (error) {
    console.error("Vercel handler error:", error);
    res.status(500).json({ error: "Internal Server Error", details: String(error) });
  }
}
