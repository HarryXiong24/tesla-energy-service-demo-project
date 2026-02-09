package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"tesla-energy-service/server/db"
	"tesla-energy-service/server/middlewares"
	"tesla-energy-service/server/routes"
)

func main() {
	// load .env
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using default values")
	}

	// init db
	if err := db.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}

	r := gin.New()
	// global middlewares
	r.Use(middlewares.LoggerMiddleware())
	r.Use(gin.Recovery())
	r.Use(middlewares.CorsMiddleware())

	// setup routes
	routes.RegisterRoutes(r)

	// get port
	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "8080"
	}

	// start server
	log.Printf("Server starting on :%s...\n", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
