import { type User, type InsertUser, type GeneratedImage, type InsertImage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Image storage methods
  createGeneratedImage(image: InsertImage): Promise<GeneratedImage>;
  getGeneratedImages(limit?: number): Promise<GeneratedImage[]>;
  getGeneratedImageById(id: string): Promise<GeneratedImage | undefined>;
  deleteGeneratedImage(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private images: Map<string, GeneratedImage>;

  constructor() {
    this.users = new Map();
    this.images = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createGeneratedImage(insertImage: InsertImage): Promise<GeneratedImage> {
    const id = randomUUID();
    const image: GeneratedImage = {
      id,
      prompt: insertImage.prompt,
      imageUrl: insertImage.imageUrl,
      size: insertImage.size || "1024x1024",
      quality: insertImage.quality || "standard",
      createdAt: new Date(),
    };
    this.images.set(id, image);
    return image;
  }

  async getGeneratedImages(limit: number = 50): Promise<GeneratedImage[]> {
    const images = Array.from(this.images.values());
    return images
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getGeneratedImageById(id: string): Promise<GeneratedImage | undefined> {
    return this.images.get(id);
  }

  async deleteGeneratedImage(id: string): Promise<boolean> {
    return this.images.delete(id);
  }
}

export const storage = new MemStorage();
