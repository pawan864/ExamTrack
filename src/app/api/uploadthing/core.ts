import { createUploadthing, type FileRouter } from "uploadthing/next";
import { getSession } from "@/lib/auth";

const f = createUploadthing();

export const ourFileRouter = {
  syllabusUploader: f({ 
    pdf: { maxFileSize: "16MB", maxFileCount: 1 }, 
    image: { maxFileSize: "4MB", maxFileCount: 1 } 
  })
    .middleware(async ({ req }) => {
      const session = await getSession();
      if (!session?.userId) throw new Error("Unauthorized");
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("file url", file.url);
      return { uploadedBy: metadata.userId, url: file.url, name: file.name, type: file.type };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
