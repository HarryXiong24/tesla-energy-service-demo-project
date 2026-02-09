package services

import (
	"errors"

	"tesla-energy-service/server/models"
	"tesla-energy-service/server/repositories"
	"tesla-energy-service/server/utils"
)

type SignupInput struct {
	Email    string
	Password string
}

type SigninInput struct {
	Email    string
	Password string
}

func Signup(input SignupInput) (*models.User, error) {
	// check if user already exists
	existingUser, _ := repositories.FindUserByEmail(input.Email)
	if existingUser != nil {
		return nil, errors.New("email already registered")
	}

	// hash password
	hashedPassword, err := utils.HashPassword(input.Password)
	if err != nil {
		return nil, errors.New("failed to hash password")
	}

	user := &models.User{
		Email:    input.Email,
		Password: hashedPassword,
	}

	if err := repositories.CreateUser(user); err != nil {
		return nil, err
	}

	return user, nil
}

func Signin(input SigninInput) (*models.User, error) {
	user, err := repositories.FindUserByEmail(input.Email)
	if err != nil {
		return nil, errors.New("invalid email or password")
	}

	if !utils.CheckPassword(input.Password, user.Password) {
		return nil, errors.New("invalid email or password")
	}

	return user, nil
}
