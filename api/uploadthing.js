// api/uploadthing.js
import { createRouteHandler } from "uploadthing/server";
import { createUploadthing } from "uploadthing/server";
import { getUserFromRequest } from "../lib/auth.js";

const f = createUploadthing();

const uploadRouter = {
  noteImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const user = await getUserFromRequest(req);
      if (!user) throw new Error("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("file url", file.url);
      return { url: file.url };
    }),
};

export default createRouteHandler({
  router: uploadRouter,
});

export const config = { runtime: "edge" };
