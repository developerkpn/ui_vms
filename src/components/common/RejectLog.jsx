import { Box, Fade, IconButton, Popper, Tooltip, TextField, Button, Typography } from '@mui/material';
import { useState, useEffect, useRef, forwardRef } from 'react';
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import { ExpandMore, ExpandLess, AttachFile } from '@mui/icons-material';

const extractLinks = (text) => {
  if (!text) return { textWithoutLinks: '', images: [], files: [] };
  const urlRegex = /(https?:\/\/[^\s]+|\/static\/[^\s\)]+)/g;
  const matches = text.match(urlRegex) || [];
  const uniqueUrls = [...new Set(matches)];
  
  const images = [];
  const files = [];
  uniqueUrls.forEach((url) => {
    const cleanUrl = url.replace(/[\)\],]$/, '');
    if (/\.(jpg|jpeg|png|gif|webp)$/i.test(cleanUrl)) {
      images.push(cleanUrl);
    } else {
      files.push(cleanUrl);
    }
  });

  return { images, files };
};

const getFullUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const beUrl = import.meta.env.VITE_URL_BE || 'https://localhost:5000/';
  const base = beUrl.endsWith('/') ? beUrl : `${beUrl}/`;
  return `${base}${url.replace(/^\//, '')}`;
};

const LogCard = forwardRef(({ remark, date, is_field, who }, ref) => {
  const { images, files } = extractLinks(remark);

  return (
    <Box sx={{ width: '100%', backgroundColor: '#f2ede4', borderRadius: '12px' }} ref={ref}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '1rem',
          margin: '0 1rem 0 1rem',
          padding: '1rem 0 0 0',
        }}
      >
        <div style={{ fontWeight: 600 }}>{who}</div> 
        <div style={{ fontSize: '13px', color: '#666' }}>{date}</div>
      </div>
      <Box sx={{ overflowWrap: 'break-word', p: 3 }}>
        <TextField value={remark || ''} fullWidth disabled multiline />
        
        {images.length > 0 && (
          <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {images.map((imgUrl, i) => (
              <a key={i} href={getFullUrl(imgUrl)} target="_blank" rel="noreferrer">
                <img
                  src={getFullUrl(imgUrl)}
                  alt="lampiran rework"
                  style={{ maxHeight: '110px', maxWidth: '160px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #ccc' }}
                />
              </a>
            ))}
          </Box>
        )}

        {files.length > 0 && (
          <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {files.map((fileUrl, i) => (
              <Button
                key={i}
                size="small"
                variant="outlined"
                startIcon={<AttachFile />}
                href={getFullUrl(fileUrl)}
                target="_blank"
                rel="noreferrer"
                sx={{ textTransform: 'none', fontSize: '12px' }}
              >
                Lihat Lampiran File
              </Button>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
});

const RejectLog = ({ ticket_id, ticket_state }) => {
  const axiosPrivate = useAxiosPrivate();
  const [open, setOpen] = useState(false);
  const [dataLog, setDataLog] = useState([]);
  const MainLogRef = useRef(null);
  const [selected, setSelected] = useState({
    id: '',
    remarks: '',
    create_at: '',
    create_by: '',
  });

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const { data } = await axiosPrivate.get(
          `/ticket/rejectlog?ticket_id=${ticket_id}&ticket_state=${ticket_state}`,
          {
            withCredentials: true,
            signal: controller.signal,
          }
        );
        if (data && data.length > 0) {
          setDataLog(data);
          setSelected(data[0]);
        }
      } catch (error) {
        console.error(error);
      }
    })();
    return () => {
      controller.abort();
    };
  }, [ticket_id, ticket_state]);

  if (dataLog.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <Typography variant="body2" color="text.secondary">
          Belum ada riwayat rework / penolakan untuk tiket ini.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ width: '100%', backgroundColor: '#158fff', borderRadius: '12px', p: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ padding: '0 0 0 1rem', margin: '0 0 1rem 0', color: 'white' }}>
            Reject Log ({dataLog.length} riwayat)
          </h4>
          <Tooltip placement="top" title={<h3>See reject history</h3>}>
            <IconButton
              sx={{ width: '2rem', height: '2rem' }}
              onClick={(e) => {
                setOpen(!open);
              }}
            >
              {open ? <ExpandLess sx={{ color: 'white' }} /> : <ExpandMore sx={{ color: 'white' }} />}
            </IconButton>
          </Tooltip>
        </div>
        <LogCard
          ref={MainLogRef}
          remark={selected.remarks}
          key={selected.id}
          date={selected.create_at}
          who={selected.create_by}
          is_field
        />
      </Box>
      <Popper open={open} anchorEl={MainLogRef.current} placement="top" sx={{ width: '50%', zIndex: 1300 }} transition>
        {({ TransitionProps }) => (
          <Fade {...TransitionProps}>
            <Box sx={{ height: '16rem', overflowY: 'auto', backgroundColor: 'white', p: 1, borderRadius: '8px', boxShadow: 3 }}>
              {dataLog.length > 0 &&
                dataLog.map((item) => (
                  <div key={item.id} style={{ margin: '0.5rem 0 0.5rem 0' }}>
                    <LogCard remark={item.remarks} date={item.create_at} who={item.create_by} />
                  </div>
                ))}
            </Box>
          </Fade>
        )}
      </Popper>
    </>
  );
};

export default RejectLog;
