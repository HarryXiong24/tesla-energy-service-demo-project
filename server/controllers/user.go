package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"tesla-energy-service/server/services"
	"tesla-energy-service/server/types"
)

func GetUser(c *gin.Context) {
	// only use the id from JWT context to prevent
	idVal, exists := c.Get("id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.Response{
			Status:  -1,
			Message: "unauthorized: missing user identity",
		})
		return
	}
	id := idVal.(int64)

	user, err := services.GetUserByID(id)
	if err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "success",
		Data: struct {
			ID    int64  `json:"id"`
			Email string `json:"email"`
		}{
			ID:    user.ID,
			Email: user.Email,
		},
	})
}

func UpdateUser(c *gin.Context) {
	// only use the id from JWT context to prevent
	idVal, exists := c.Get("id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.Response{
			Status:  -1,
			Message: "unauthorized: missing user identity",
		})
		return
	}
	id := idVal.(int64)

	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	user, err := services.UpdateUser(id, services.UpdateUserInput{
		Email:    input.Email,
		Password: input.Password,
	})
	if err != nil {
		c.JSON(http.StatusOK, types.Response{
			Status:  -1,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "success",
		Data: struct {
			ID    int64  `json:"id"`
			Email string `json:"email"`
		}{
			ID:    user.ID,
			Email: user.Email,
		},
	})
}

// logs out a user
func Signout(c *gin.Context) {
	c.JSON(http.StatusOK, types.Response{
		Status:  0,
		Message: "signout successful",
	})
}
