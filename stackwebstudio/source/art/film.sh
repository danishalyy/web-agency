# Raises the closing film's frames to 24 fps as a seamless loop: bash film.sh FRAMES_DIR out.mp4
# FRAMES_DIR holds the 48 frames three times over, numbered 000 to 143. The middle loop is kept.
ffmpeg -v error -y -framerate 6 -i $1/%03d.png -vf "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start_frame=192:end_frame=384,setpts=PTS-STARTPTS,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 23 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart $2
