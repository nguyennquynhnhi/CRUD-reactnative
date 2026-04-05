const CLOUD_NAME = 'dkeoapicr'; 
const UPLOAD_PRESET = 'crud_reactnative'; 

export const uploadImageToCloudinary = async (imageUri) => {
  if (!imageUri) return null;

  const data = new FormData();
  data.append('file', {
    uri: imageUri,
    type: 'image/jpeg', // Mặc định để jpeg
    name: 'upload.jpg',
  });
  data.append('upload_preset', UPLOAD_PRESET);
  data.append('cloud_name', CLOUD_NAME);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: data,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'multipart/form-data',
      },
    });

    const result = await response.json();
    return result.secure_url; // Trả về link ảnh HTTPs để lưu vào Firestore
  } catch (error) {
    console.error("Lỗi upload ảnh:", error);
    throw error;
  }
};