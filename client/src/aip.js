const BASE_URL = "https://jobportal-backend-1-npug.onrender.com"


export async function getData() {
  const response = await fetch(`${BASE_URL}/`);
  const data = await response.text();
  return data;
}
