const CLOUD_NAME = 'dkeoapicr'; 
const UPLOAD_PRESET = 'crud_reactnative'; 

export const uploadImageToCloudinary = async (base64Img) => {
    if (!base64Img) return null;

    const data = new FormData();
    data.append('file', base64Img); 
    data.append('upload_preset', UPLOAD_PRESET);
    data.append('cloud_name', CLOUD_NAME);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: data,
        });
        
        const result = await response.json();
        
        if (!response.ok) {
        throw new Error(result.error?.message || 'Lỗi từ Cloudinary');
        }
        
        return result.secure_url;
    } catch (error) {
        console.error("Chi tiết lỗi Upload:", error);
        throw error;
    }
};