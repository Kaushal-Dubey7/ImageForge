import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateImageSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";

// Using Nebius AI Studio for image generation - OpenAI compatible API
const openai = new OpenAI({ 
  baseURL: "https://api.studio.nebius.ai/v1/",
  apiKey: process.env.NEBIUS_API_KEY || process.env.OPENAI_API_KEY || "default_key"
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate image endpoint
  app.post("/api/generate-image", async (req, res) => {
    try {
      const validatedData = generateImageSchema.parse(req.body);
      const { prompt, size, quality } = validatedData;

      // Generate image using Nebius AI Studio
      const response = await openai.images.generate({
        model: "black-forest-labs/flux-schnell", // Fast, cost-effective model
        prompt: prompt,
        n: 1,
        size: size as "1024x1024" | "1792x1024" | "1024x1792",
        response_format: "url",
      });

      if (!response.data || response.data.length === 0) {
        throw new Error("Failed to generate image - no data returned");
      }

      const imageUrl = response.data[0]?.url;
      
      if (!imageUrl) {
        throw new Error("Failed to generate image - no URL returned");
      }

      // Store the generated image
      const savedImage = await storage.createGeneratedImage({
        prompt,
        imageUrl,
        size,
        quality,
      });

      res.json(savedImage);
    } catch (error) {
      console.error("Image generation error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid request data", 
          errors: error.errors 
        });
      }

      if (error instanceof Error) {
        if (error.message.includes("API key") || error.message.includes("Unauthorized")) {
          return res.status(401).json({ 
            message: "Nebius API key is invalid or missing" 
          });
        }
        
        if (error.message.includes("billing") || error.message.includes("quota")) {
          return res.status(402).json({ 
            message: "Nebius API quota exceeded or billing issue" 
          });
        }

        if (error.message.includes("rate limit")) {
          return res.status(429).json({ 
            message: "Rate limit exceeded. Please try again later." 
          });
        }
      }

      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate image" 
      });
    }
  });

  // Get all generated images
  app.get("/api/images", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const images = await storage.getGeneratedImages(limit);
      res.json(images);
    } catch (error) {
      console.error("Get images error:", error);
      res.status(500).json({ 
        message: "Failed to fetch images" 
      });
    }
  });

  // Get specific image
  app.get("/api/images/:id", async (req, res) => {
    try {
      const image = await storage.getGeneratedImageById(req.params.id);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }
      res.json(image);
    } catch (error) {
      console.error("Get image error:", error);
      res.status(500).json({ 
        message: "Failed to fetch image" 
      });
    }
  });

  // Delete image
  app.delete("/api/images/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGeneratedImage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Image not found" });
      }
      res.json({ message: "Image deleted successfully" });
    } catch (error) {
      console.error("Delete image error:", error);
      res.status(500).json({ 
        message: "Failed to delete image" 
      });
    }
  });

  // Clear all images
  app.delete("/api/images", async (req, res) => {
    try {
      const images = await storage.getGeneratedImages();
      for (const image of images) {
        await storage.deleteGeneratedImage(image.id);
      }
      res.json({ message: "All images cleared successfully" });
    } catch (error) {
      console.error("Clear images error:", error);
      res.status(500).json({ 
        message: "Failed to clear images" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
