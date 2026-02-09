package repositories

import (
	"tesla-energy-service/server/db"
	"tesla-energy-service/server/models"
)

// returns a user by ID
func FindUserByID(id int64) (*models.User, error) {
	var user models.User
	if err := db.DBInstance.First(&user, id).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

// returns a user by email
func FindUserByEmail(email string) (*models.User, error) {
	var user models.User
	if err := db.DBInstance.Where("email = ?", email).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

// creates a new user
func CreateUser(user *models.User) error {
	return db.DBInstance.Create(user).Error
}

// updates a user
func UpdateUser(user *models.User, updates map[string]interface{}) error {
	return db.DBInstance.Model(user).Updates(updates).Error
}