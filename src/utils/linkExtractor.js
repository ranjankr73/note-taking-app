
export const extractUrlsFromMarkdown = (markdown) => {
  const regex = /!?\[.*?\]\((.*?)\)/g;
  let matches;
  const urls = [];
  while ((matches = regex.exec(markdown)) !== null) {
    urls.push(matches[1]);
  }
  return urls;
};