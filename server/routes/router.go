package routes

import (
	"github.com/gin-gonic/gin"

	"tesla-energy-service/server/controllers"
	"tesla-energy-service/server/middlewares"
)

func RegisterRoutes(r *gin.Engine) {

	// api v1 routes
	v1 := r.Group("/api")
	{
		// public routes
		auth := v1.Group("/")
		{
			auth.POST("/signup", controllers.Signup)
			auth.POST("/signin", controllers.Signin)
		}

		// device routes
		v1.GET("/devices", controllers.GetDevices)

		// protected user routes
		users := v1.Group("/users")
		users.Use(middlewares.AuthMiddleware())
		{
			users.GET("/get-profile", controllers.GetUser)
			users.PUT("/update-profile", controllers.UpdateUser)
			users.POST("/signout", controllers.Signout)

			// protected plan routes
			plans := users.Group("/plans")
			{
				plans.GET("/get-plans", controllers.GetPlans)
				plans.GET("/get-plans/:id", controllers.GetPlan)
				plans.POST("/create-plan", controllers.CreatePlan)
				plans.PUT("/update-plan/:id", controllers.UpdatePlan)
				plans.DELETE("/delete-plan/:id", controllers.DeletePlan)
			}
		}
	}
}
