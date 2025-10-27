import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Paper,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { translations } from "../../utils/translations";
import NavBar from "../../components/navbar/NavBar";
import { Home, Person, Store } from "@mui/icons-material";
import { reviewApi } from "../../api/reviewApi";
import Loading from "../../components/loading/Loading";
import BreadCrumbs from "../../components/breadcrumbs/BreadCrumbs";

const Profile = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewApi.getAllReviews();
      setReviews(res.data);
    } catch (error) {
      console.error("Error fetching data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const getReviewByUser = (userId) => {
    const getReviews = reviews.filter(
      (review) => review.user?._id === userId || []
    );
    return getReviews;
  };

  if (loading) {
    return <Loading loading={loading} />;
  }

  return (
    <>
      <NavBar />
      <Box p={3}>
        {user && (
          <Box>
            <BreadCrumbs
              items={[
                { icon: <Home />, path: "/", name: "Home" },
                { icon: <Store />, path: "/shop", name: "Shop" },
                {
                  icon: <Person />,
                  path: window.location.href,
                  name: "Profile",
                },
              ]}
            />
            <Typography sx={{ mt: 2 }} variant="h4" color="primary">
              {translations[language].profile}
            </Typography>
            <Stack direction={"column"} spacing={3} marginY={5}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Avatar
                  alt={user.name || "User"}
                  sx={{
                    bgcolor: "primary.main",
                    color: "white",
                    width: 50,
                    height: 50,
                    fontWeight: "bold",
                  }}
                />
                <Typography variant="h6" sx={{ marginLeft: 3 }}>
                  {user.name}
                </Typography>
              </Box>
              <Typography variant="caption">
                {translations[language].email} {" ・ "} {user.email}
              </Typography>
              <Typography color="primary">
                {translations[language].role} {" ・ "} {user.role}
              </Typography>
            </Stack>

            {/* Reviews */}
            {getReviewByUser(user.id).length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {translations[language].no_reviews || "No reviews yet."}
              </Typography>
            ) : (
              getReviewByUser(user.id).map((review) => (
                <React.Fragment key={review._id}>
                  <Typography sx={{ mt: 2 }} variant="subtitle1">
                    <q>{review.reviewText}</q> -{" "}
                    {review.user?.name || "Anonymous"} 「{" "}
                    {review.user?.email || ""} 」
                  </Typography>
                  <Box sx={{ mt: 1, mb: 2 }}>
                    <Rating
                      name="half-rating-read"
                      value={review.reviewRating}
                      readOnly
                      size="small"
                    />
                  </Box>
                </React.Fragment>
              ))
            )}
          </Box>
        )}
      </Box>
    </>
  );
};

export default Profile;
