package db

import (
	"log"
	"os"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"tesla-energy-service/server/models"
)

var DBInstance *gorm.DB

func InitDB() error {
	var err error

	// get database path
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./db/demo.db"
	}

	DBInstance, err = gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return err
	}

	log.Println("Database connected successfully")

	// create tables
	if err := DBInstance.AutoMigrate(
		&models.User{},
		&models.Plan{},
	); err != nil {
		return err
	}

	log.Println("Database tables created successfully")

	return nil
}
