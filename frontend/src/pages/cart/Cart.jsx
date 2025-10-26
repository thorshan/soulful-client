import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cartApi } from "../../api/cartApi";
import { useAuth } from "../../contexts/AuthContext";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  IconButton,
  CircularProgress,
  Stack,
  Divider,
  Grid,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

const Cart = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const userId = user.id;

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const res = await cartApi.getCart(userId);
        setCart(res.data);
      } catch (err) {
        setError("Failed to load cart");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [userId]);

  // Update quantity
  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      const res = await cartApi.updateQuantity({ userId, itemId, quantity });
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Remove item
  const handleRemove = async (itemId) => {
    try {
      const res = await cartApi.removeFromCart({ userId, itemId });
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Clear cart
  const handleClear = async () => {
    try {
      const res = await cartApi.clearCart(userId);
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading)
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Typography color="error" align="center" mt={6}>
        {error}
      </Typography>
    );

  if (!cart || cart.items.length === 0 || id === null)
    return (
      <Box textAlign="center" mt={8}>
        <ShoppingCartIcon sx={{ fontSize: 60, color: "grey.500" }} />
        <Typography variant="h5" fontWeight={600}>
          Your cart is empty 
        </Typography>
        <Typography color="text.secondary">
          Add some items to start shopping!
        </Typography>
      </Box>
    );

  return (
    <Box maxWidth="800px" mx="auto" mt={6} px={2}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Your Cart
      </Typography>

      <Stack spacing={3}>
        {cart.items.map((cartItem) => (
          <Card
            key={cartItem.item._id}
            variant="outlined"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 2,
              borderRadius: 3,
              boxShadow: 1,
            }}
          >
            <Grid spacing={2} alignItems="center">
              {/* Product Info */}
              <Grid xs={5}>
                <CardContent sx={{ p: 0 }}>
                  <Typography variant="h6">{cartItem.item.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    ${cartItem.item.price?.toFixed(2) || "0.00"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Quantity: {cartItem.quantity}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Item Total Price: {cartItem.item.price * cartItem.quantity}
                  </Typography>
                </CardContent>
              </Grid>

              {/* Controls */}
              <Grid item xs={4}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="flex-end"
                  spacing={1.5}
                >
                  <Tooltip title="Decrease quantity">
                    <IconButton
                      onClick={() =>
                        handleUpdateQuantity(
                          cartItem.item._id,
                          Math.max(1, cartItem.quantity - 1)
                        )
                      }
                      color="primary"
                    >
                      <RemoveIcon />
                    </IconButton>
                  </Tooltip>

                  <Typography>{cartItem.quantity}</Typography>

                  <Tooltip title="Increase quantity">
                    <IconButton
                      onClick={() =>
                        handleUpdateQuantity(
                          cartItem.item._id,
                          cartItem.quantity + 1
                        )
                      }
                      color="primary"
                    >
                      <AddIcon />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Remove item">
                    <IconButton
                      onClick={() => handleRemove(cartItem.item._id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Grid>
            </Grid>
          </Card>
        ))}
      </Stack>

      <Divider sx={{ my: 4 }} />

      <Grid item xs={12} mt={4}>
        <Card sx={{ p: 2, borderRadius: 2, boxShadow: 1 }}>
          <CardContent
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              Grand Total
            </Typography>
            <Typography variant="h6" fontWeight={600}>
              {cart.items
                .reduce(
                  (total, cartItem) =>
                    total + (cartItem.item.price || 0) * cartItem.quantity,
                  0
                )
                .toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Footer Section */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
      >
        <Button
          onClick={handleClear}
          variant="outlined"
          color="error"
          sx={{ borderRadius: 2 }}
        >
          Clear Cart
        </Button>

        <Typography variant="h6" fontWeight={600}>
          Total Items:{" "}
          {cart.items.reduce((sum, item) => sum + item.quantity, 0)}
        </Typography>
      </Stack>

      <Box textAlign="right">
        <Button
        component={ Link }
        to={"/"}
        >Continue Shopping</Button>
        <Button
          variant="contained"
          color="primary"
          size="large"
          sx={{ borderRadius: 3, px: 4 }}
        >
          Proceed to Checkout
        </Button>
      </Box>
    </Box>
  );
};

export default Cart;
