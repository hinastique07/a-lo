// Thợ phụ: nặn người ở một luồng riêng, để luồng vẽ hình không phải đứng chờ. people.js gửi việc qua, ở đây gửi mấy dãy số về.
self.window = self;
importScripts("../../lib/three.min.js", "faces.js", "sculpt.js", "body.js", "head.js", "people.js");

onmessage = ({ data: [n, job] }) => {
  const out = job.options ? People.statue(job.look, job.options) : People.mold(job);
  // Đưa luôn vùng nhớ qua bên kia chứ không chép lại
  const buffers = [], find = (o) => { if (ArrayBuffer.isView(o)) buffers.push(o.buffer); else if (o && typeof o === "object") Object.values(o).forEach(find); };
  find(out);
  postMessage([n, out], buffers);
};
