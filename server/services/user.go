package services

import (
	"errors"

	"tesla-energy-service/server/models"
	"tesla-energy-service/server/repositories"
	"tesla-energy-service/server/utils"
)

type CreateUserInput struct {
	Email    string
	Password string
}

type UpdateUserInput struct {
	Email    string
	Password string
}

// returns a user by ID
func GetUserByID(id int64) (*models.User, error) {
	user, err := repositories.FindUserByID(id)
	if err != nil {
		return nil, errors.New("user not found")
	}
	return user, nil
}

// updates an existing user
func UpdateUser(id int64, input UpdateUserInput) (*models.User, error) {
	user, err := repositories.FindUserByID(id)
	if err != nil {
		return nil, errors.New("user not found")
	}

	updates := map[string]interface{}{}
	if input.Email != "" {
		updates["email"] = input.Email
	}
	if input.Password != "" {
		// check if password is equal to previous password
		if utils.CheckPassword(input.Password, user.Password) {
			return nil, errors.New("new password cannot be same as previous password")
		}

		// hash password before updating
		hashedPassword, err := utils.HashPassword(input.Password)
		if err != nil {
			return nil, errors.New("failed to hash password")
		}
		updates["password"] = hashedPassword
	}

	if len(updates) > 0 {
		if err := repositories.UpdateUser(user, updates); err != nil {
			return nil, err
		}
	}

	return repositories.FindUserByID(id)
}
