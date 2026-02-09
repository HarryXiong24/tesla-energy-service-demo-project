package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"tesla-energy-service/server/middlewares"
	"tesla-energy-service/server/services"
	"tesla-energy-service/server/types"
)

func Signup(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	user, err := services.Signup(services.SignupInput{
		Email:    input.Email,
		Password: input.Password,
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	// generate JWT token
	token, err := middlewares.GenerateToken(user.ID, user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, types.Response{
			Status:  -1,
			Message: "failed to generate token",
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "signup successful",
		Data: struct {
			ID    int64  `json:"id"`
			Email string `json:"email"`
			Token string `json:"token"`
		}{
			ID:    user.ID,
			Email: user.Email,
			Token: token,
		},
	})
}

func Signin(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	user, err := services.Signin(services.SigninInput{
		Email:    input.Email,
		Password: input.Password,
	})
	if err != nil {
		c.JSON(http.StatusUnauthorized, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	// generate JWT token
	token, err := middlewares.GenerateToken(user.ID, user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, types.Response{
			Status:  -1,
			Message: "failed to generate token",
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "signin successful",
		Data: struct {
			ID    int64  `json:"id"`
			Email string `json:"email"`
			Token string `json:"token"`
		}{
			ID:    user.ID,
			Email: user.Email,
			Token: token,
		},
	})
}
