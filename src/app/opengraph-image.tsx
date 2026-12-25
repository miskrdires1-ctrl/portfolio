import { ImageResponse } from 'next/og';

const LOGO_DATA_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAACKCAYAAABFC8NFAAAACXBIWXMAAD2EAAA9hAHVrK90AAAZkElEQVR4nO2dCVAb573A126SXq8vTZOXtjNJ3KaHuXyBhABJxsTGxgFs4xTfSdoE2/ERg+32ucd7Q8PpA4QESEKAOQ04OAYMvd6kr+lrEnPagC5At8RhQNg5nDqJD/bNt5IolrTS7mpXWgl+M/9hxjNmD//8fd/u/r//H4IWWWSRRRbBSCbc/FjGdFtiuvnKoUC5aT8z1aelGms5EAwv8fW5BCSpcPNXjt1q52SYrwjSZ9qmj5mvPDg60xIJBQgp4/Xh202191NMdcbtptrT240Nz/v6nAKCA7Dk0eMzV/IzzO0fZcxcgdOtcWy6TQQFGCmjtaLto3VwiqkO3masfbDNVPvXbaM1+5LGJd/w9bn5JcdutT+XYW7vzJhphx+Sx9w2ffzj5u9AAUaqqeI724x10ymmWnibNbYiUf1JsqG6cFEkHGSY25MzzFduOsoDRp/W16EAJcVUk/awPDXwFqMlko3V2mRDNdvX50hrMuH3HjluvvL7DHP7AxR5ejPhzKVQgJIJZy7daqztBOLYyYNEkqH6XpKx+nSqvPkxX58r7Thxs/XZ4+b2D44j4jjKc3S6LaAWzmgkGarCtxir7zvIY41EQxX8ov58T5K+Ogj1lyw0Mm5Zpiw0ed40t8FvTrcJoQXCFkO1CFUeayToK+8kGCtPBfKIjG3KummZsuzlOWZZMNvkmTnyScuT0AIh0djwRLKhetomT6KdPJsN55FIAKGvfDdBVf4MtBCnrBMzlinLpTzmNvhoAC+c0UgyVKW5l+c8vElfCeLjjbqKA9BCmrJOzFimLJs86ejyBPTCGQ1wzYnGqk4M8sAbrRGvL29eP1b7ZIBPWR2/Pz5jmbLcyXNkgSycXS2oN+vP38cmTwUcr6uAN2jLb2zQShKhQOPkrT8sO3Gzo/PEzflTlouRxzL6BNwbZ7y8aKgSYZYHiXJ4vVYyu15XXhLRJ3kUCgROIlNW+02c8iyohTMaiUbRE5sNldPO5alwlEdXDr9gjXVaSaNfT/9gyjqJTFkdD47jkcfcuiAXzmhsMlSl4ZUnTitBIlZTJvTbKeskMmV1wA/Lc8WtPIenW7v9+n8OyYB7sUlf2Y0mz3oUedYhUQav1ZSdgvxzysIvzxFEoJYqX18D3dioq6gmIk8sCI14lqsS039EPwD3PXpipr3gxEz7LFF5jky3woemLnf4+lroRry+ssMmzwY88lhGIJirEd9jq8qSITpzYqbjLBDHE3kOT7fAh6Yvd/n6WuhGvL68m6g8azViIBDMVYvvrNWKuBAdOTnzB9aJmY77iDwzxOUB8cb0ZZ2vr4dubNBV6D2SxxpslfBj9oh4FUQn3oT/9NUTMx1yT+U5ZI2D0y23fX1NdGO9tvwzR3kkuOThqEW2GI8dEv8AotvUhSqPGbs8b1hGIPjAePtiKqcVkI1IojyWUInU0RrR0xA9pq72+9jlabXIg4jjXJ6DU0Cg5ud8fW10IU5XuewhebQeyqMWgakMZqtKe2Llpf/m46mrXU62PCDSzM0RPrswmrFBU8YgXx5LxKiEf01QCb7qkws7PtN+Bo88R1zJYxUHGX2m3oH3T1/a7JOLoiEv6CWbXcqjwSYP204eq0BwzEjpaa9f1MmZNtZxs2XqIlseEGlTza94/aJoynqd5FV38nCJyDNSikT0cMnnXLXwWa9OXcfNlqnLlTxHCcqzH/ycfOek1y6I5sTpJL+kSp45iUZKK7x2QRkzV85SKc/+yXfg1yebvT+s0pQ4bdkZe3nWkigPiKih4vusEWEw5ReTbp26UJPfSZAnbfISnDbZ/EfKL8ZPiNNK/uwoj5g0eaKHS5CIGi5+h9ILeVNlmbqc7BYlWZ5L8OuTl+BfTDTHQgucdbryTUCeWLzy2InjTh5bRCoFUZROXS6T393KcxmzPK+BuNHcDworQAuUBJXgq7GashFvyRM1XAKzhor/TtnUlWFuv59OoTyvz8nTjMQvbiBB/zQEilinlWS5fMdDUJ5oFHmihoqRiFQKNpI+daWb2+U+kAf++cTFqb0z9f8OLTBi1RU/XqsRf+5teZBQCgYgMhP6wNRFhTxp7uS58TYSr0xczIcWGLFa8Z+Ivl32SJ6hYjCNwSxF0U7Spq5085X7ZMmzH6c8ryJx8ct9puYfQwuEWI1ol0/lUQpglkKgDZFnPubx1HXM3Cb3rTzICAS/PH7xErQAiBmq/NZabdmYT+QB4swLpoL/hkcXk25uy/VUngMkyIMIZPm5FgpwYrVlfDrIEwlCzp+I6CNYIQ3sBEifaZvEmkVItTwvTzTB+yaaAvqxfq1WsoKrKbtHC3kUfEvIi35DeO1DRJ6DqPJcwrPmcSYPvHeiCd4z3hSYj/Vw5lKuRnyViDwxBOVhuZMHEYj/MVNZgn+D5zHzlbfoIM++efLsHW+C94w13HjNXPktKMCIVYv3UyoP2mLZlTwKPlgHwQx50RncF3TM3HodizxveFOe8UYkdo815EEBxHplyZNcjchMR3mY8iKYKedN43ovlDF9+ftvTrfO+kKel93Jg8SFL1NNdQHzWM9Vi6voK48lwqUC7BmiR6fb9mNNfve+PA3wrvEGeOdYQ0A81nM0YjZXLZqlszwMeREcIef9N+aLOjrd2uYteV4hIM+uMUQgeOfYhZ9Dfkzse5mPcNWiAY/lsROHbHkQgWSFVzG/PDwy3fIp1uT3h75reVceOHXswuepEw1+m3zPVYt/SRd5mC7kYch4QKD7mJ7Gjky1bnIpzxRReeze8Xgozw5rpI7WG3aPNzwF+RmxqvJnOBrxbZzJ727TMUiVR8azi8Jdbi/ssLml2LfyNGKXZ6we/tloPfwzU/27/vaCkaMWv+NP8kTIeHC4tKDW7YUdnm7VeJJFaC/Pz6mWZ7QefgmEqdZvHu25alEaGSmo3pQnQloIYsrl4/yhmZZgusuT6kye0Tp4u6l2NmWsLhWiORy1cBtHI77nh/IgsUbKY6Be3GFz60lP5UH7rvXyxMXBVyYu/te+iYstpMtjjRRj3adbDPUhEE1ZqxXHczTiLyiVR1lsZikEv2MpBZ+5lGeeOFjlCUd+FqA/zh+eavkbEXlecyXPxMXbe8eal9uO8aq+9dv7JhpNWOXZgVUeE4haeJuxZjhVK3kcohlslSgKLJopkweIoxScsu11ZykEDWTLg8RAgfPH+QO3mh8/NNVyl1Dyu6uRx0kez94bTev2jDc9IF2euVZJ1Vfo1D4yViMK46pFN8lMfreT55J9kQSmkp9ERJ4IV/IMFsBrBs/dZyrzHB/nD0637PA4f9lpIljTHmc3dc9441mUN8weymNplZRsqMb+5pRCOCOi57ka8TiF6RgTUfJChwZ8oEZ0pJxvJlMeW6wZOOf4OP/GdEst+fJcvLvH2PCEsxt7oE/y6O6xhh4gD/qTFjF5kE43hpoHWwzVPq3YHq0RPc1Wi0aozOVhKvkpaMePlBeJSZfHMgo5Ps6/MXXZ6Gnyu30i2L6Jpndd3eC9E/Uhu8Yv3CEmTy2qPLZWSYnGqo+STRU++ejKMYqeYKtEUorzl+tcnUOkgsclXZ6Bc/DqgXNGh4MdnHpnikx5LI/qDYfd3eid4w1HncozSkyeZKs8th5bLxrPDyWovLstKGJc8g2OSvQ+xfI4nboeAoaXMGQ8PZnyINF/dsrhWAesApGWgjreOLt3tN59HysYXrJjtL7DE3m2oMiTaKxCWiVtNlS1eGtRHdEneZSjEv6J6hRUV1PXfBgy3mlS5QEjEJpApOYvjzd1Y73pKTfqnk4drZ90KY+JmDxzHf4Mlb+EqAbOXMpRiS5Snr+sELj/pGCFJeWvJFUeNIH2T12aIjH5HXwQ/S2ee//S6IXNqaa6WSzyOHY0di0P0ulGX3l/k65qE0QVMLyEoxJJvCCP+6nLDoa8SIpJHofFshN5QFw/4yhQmlUgfIlgKPIg0Yz7jfBLpnoJFfLMtUrSnb8Zbyj/IUQBbLXojDeS37FOXfNhSAt/Q5o8/WfRBSJv50Sjmmg52+2mumF7ebZhlcfgQh5btxtdZT84DkQibJUw3TtZhHyXT11oRMj5zzGkhbOkyIMm0OuTzVMkJr+fJfqPkWKqZ6aM1t0lTR69Y5+tDfryGogk2CrRaxyVcJZyeQhMXfOJkPLeJ0We/rPwKjSByMpf3jnWFOPJP8o2Y+3vXMtTjUOeyofkQTrdgJ4T2oqjkIewtZLn2GrRZ97IXyYydc0nfLDwMCnyoAn0mlUgj5PfxxomPe31Bf7+VmPN38mSx3lryIq7G3QSjyqgsVWiVu8kvxObuuYT0VfwVIS04K7H8oC4dtq5QGTkL+8aa5RAJLB1rOrZraaaWxTJY20bIJkEqaVEzi9GJdzolfxlD6eu+YQPFvyRiDxz4lhGHzSB3p4iJfl9tOFFiCS2GqpfJiKP66a0dj0nNGWdeCu1h8ibH+OohcPeSH73dOqaT7i0YK/H8lw/A69AE8jj5PexC7df1Vd/DSKRLYbqRsrkmSveXVaG55zYI6L/8kSeKOzyeDx1zWflwLlvhg+cu+2JPCvRBPrFBBDIsxTUneMNUohkwCN3sqH6fVfyJHgkj6X+cqxWkoZn4Ux58ruC3xszdIb0GgBrBs5JPZEHEagv31EgUIvQ0/zlnWPkCwTYoJU8nmisvkaVPEhjWm3ZF1ytOBLLwpnq/GWmUqBmSfnfpeJerrYJhEUeqzjz5Vl57TS6QCQkv1MiECBBdf4/Eg1VStQXhB7IM9c2QC2e4Bok33e1cKZcHgV/nDVURFkzOEQgD+RBFehVq0Ce7Zyop0wgQMJo+TOb9ed12OUpxyTPw31FRR+ARbL9scGfsdXCYUp3Tij4HzPlRaupvIer+89KPZEHRBiaQA9/msAnjyUdg1qBAAnGmh8l6M+PUyLP3DZjcZGzhTO1I4/gDkgAo/r+2QQiNPJYw6lAr4xbBCIuD5JBSLlAgE3G8tBNuooZovJgqfzOVon2gN2ubLV4XcxIqZA9IrxD4ZrnHlPGT/LGvQMCob4gxCAPIlBvnnOBHOQZd7lgdpL8XucVgQAbNJWMeH3FJ1jlsYw6OHpOqIT/5KiEkyRnEcJONvvNMuX8V7113xCBPJBnRV++c4FeRgRq8kAeJAXDawIBNukro+P1FbfJkIfSyu9DqPLAkQoB9Ylu81h9/V8CEZEHRKhzgZqmXMmDZeeEtwUCrNdKNqzXVXxhL0+cH8jDJFJ7kCSBiMoThibQ3olGNSF55qWgbveBQIB4fXnKel35PULyeKvyu9J+5Cmq8cXmRyCQJ/Ig0ZvvmO+1d7xRNF+e3TjlAVmE20drfSIQ4AVtxb44bfkDMjsaUyhPB6hO5ov7tMomEFF5EIFyhQ6/eO9oY+IeD+SxZBH6TiBAnFbyWpymbJYW8iidV8dgyos6wTcpX90jRCB7cTCPPHlIBPfmOX4wTzU1f333WMM/ictTB283+lYgQKymLIOu8kTKi2RkpWYQZdX1M1JP5Anpzb0T0ZfpPCV493jDHwjLA1JQaSAQIFZTluMLeViu6/KYGLIC77XWdiEQUXlCgUA9uR2ov3z3WMMhwvIgpVXoIRCAqxEX0KZtgJxvjpAWB0E0YOV8gXDKAyKsNw+9g8/OsaZnd41emHUvT52jPDQTCDzhcDWicl/XX2bK+Z+yhnAU6faWQPbyWMVxJQ+I4GvZy1weAHxRxyqPfXWMLXQSCKzr4OavcNXiJl/JE6ngf8mUFVG3mZGoQATlCenJGXR7gB1jF/KJyAOS37cYa2glkG2vOlst7PC6PHL+A6ZCsAOiGSuvnZYSkSe0JxcO7c51X8g0dbyBgyYPel0ey86JZAP9BJpLxVAJ/0J1/nLkvIpgLAU/HaIhQCDX73hQ5AHRm8vGNOynjtXfxCuPtagTLQUCgBJwMSphlzfkiZTzMyGaEmYTCKc8wT25N6FmjLW4U0frL2CrCGa3Z8tQLYNoDFctfDZmRPgR6fnLyoc6/Dm+paURYddOy/DKE2IR6ALmg6SaLuzBLQ/YOWGovgeyBiEaE6MqeYkqeZhyfiudK+av6s//QVhf/j288iDRm70b84FAXcOXTLX3cMkzt+2mKguiOTHDJY2ky6Mo+tuPce4v8zYr+vIFhOTpybkf1O2kMqsrto/Wve+ukCXKhr9pvBv1vE2EVvJ49HCpkbRpS0HNFhwyWSHNf2JFb/5t/PLkwiHd2f/AfcDto7W/JiCPpaScvsppaV86ETNSzI0eKnlAwppnlqnghUI0Z0Vf/m9xy9Odg0RQd84p3AdMMdWF4ZVnrpycvvJDyA+IHiou9HDkgZkK/mWI5oCpNawvf8KdPCFO5AlGIovYf5Btplo9Xnlse7Y2GyvRm3LQBDDVRg2VDHjSsCRSWRgF0ZzQ3tzXicoT1JXtWNIXK9tMtb9yJU8iijxgz9Ym3fnzkB/AGhauZCmLv3CbCOasbYCsyGUdbFoAw0vCevMVxEaeHDi4K+dXhI8dC7/3yBZjTf98eZIwyAP2bG3UVdxZP1aLv2G9D2ANFZ90n0Xo2HMiUlYYB9Gc0L68JKfyOF0s28nTnSMFn4I8OoFtpppI0DYAjzy2DX/xuor/hPwBOHNplFLwv3jkYcqKMJcx9iWhffl/JyRPV86D5R9me1Rpbo4kQ7UIUxVU+92iukodnV+szYel4P+EpeDPYpIHdDFW8LZCNCfs2hkGwZEHDurKEpF2IqBVQJKhagyXPNZahPHaimTIT2Ap+H/DIg9DzlO6bP1IE0J7894mJE9n9o1V/ZnfJvVkkoxVO3HLAypjaCv+AvkJLAV/H6Ze6lL+PojmrOrM/0FIb949vPIEd2XDP72aRU0ayov6qg488iClVbSS2Thd5VzHQjoTZSr8OlNRdMtlkzYZz+jxwtILhPTkCojIE9SV9WfKTupFXeWyzfrKzzDLY90pGqct50N+QqScL0IdeZB+E4VuOxDR4bNFaE/ebbzyLO/M/udPejKfp/TkEoyVp1zJ47Sok07yaYJK4NWWS0RhSnkMNHki5LzJqKuFX4doTmhv3u/wjzzZ4Cf1T82xcOYjoF0AdnksW41f0JShZ/PTDIaiaMBh5AECSQvxfxPywWeL0J68CbzyBHVle/7OBysbtRWRG3WVDx6q/O5CHhCxWomCTo1wXcGQ8dKdyPPJqv4icp9MKCC0Lz8Ntzyd2eS988FKvK5ShFWeua3GavE6yA9gKkueZMp4X9jkQbrcSAtzIboDw0tCe3IUOEceeHlXtvezKMG7oXhtxRjKmgetnJxDC3C6wpDxmv8lD+9zpvzs9yCaE9qdl+RMnmBX8oB3Pu+R/M4HKxt05TswV0HVlsFcTdk97jA1/brIJlxWtGlek7YSyA8I6c59D488QVS+88HKCzpJBxZ5bPvUORrxddCUFqI7cOZShrTQyJAV3l2jOOd6NyYNCOvOYeCVJ6jzLere+WAlTle5LE4r+cxl/WWHIgeiS/6woGbICrMiZLxqyA8I6cl5G1UeyyP6Q/Isv5pF/TsfrMRpyn6FXZ65Kqi/hmhO5MC5H66RFQVDNCe0L/tHwT2597DKE9SZBQQinudDBes0ZaecyYNeBVX0gK0S+s2HVroS1pn73ZCeXDlOecppOQPEqsvejNWUPVjrTh7bHnW18NNojSjM1+ftr4QFkjw2OKqyfVyN+J57eSz71GNUQl3ssOQpX5+338rTnRM48thgq8qSuWrxHVR5HAoclL7rq6KT/khYIMtjg6MSxnLUoo9xlJNz6E+xyAKVxwZXXRLOUQmnMNciHC7B1PRtoRK2kOSxwRkRPc9RCzXYClmW3I0eKV3r63OmI2ELUR4bXKXk+2yVUIqxCuokQy30eTVTOhG2kOWZ/4WbrSrtxlJCN2qoZChayV98vIfA962z3wvuyVVilWd5Z9ZHQVffOhpQ8tiIHzj3zZiR0r9gKaHLUgo+Zw2V0LJMnLdY+WHm065GHrtRZ3b51aw6MFpBgUyIPPOx6JGSt3HUX27hSEVPQAuMlbjkyR746dW33NcvDBTAZsOo4VIJ1rYBkUq+IXpI4N2MOT+QZ3ln9kfLO7PSMdcuDChgeEn0UEl69HDxDLbK7/y7zCH+yYCc23GseWzTVVBXdvXzH2Y+DS10QPVUllJwKkpZ/AnG+svvMuWltM8OpGzkWWjTFVYihgueihoqPh2pLP4CQ12eqUiZYCO0gORZvqCnKxxEK0qXsRQCSaSCf9/lPnUZb5Yh5wn8YZeoR/KAp6vOBfB0RTbRCsGaSCX/z+72qUfIeP8XOSigdWlhV4DycbY1j30KalBnVr/Xt9sEGgyZIIYp5/8DdauxZc/WDEPG86vktJUD574Z3J37++Du3C8dS6vkfBS8OF2RC0PB28CQ8wbt5ZnbOSEtnI2Q8QR0r9UMCO3JSQ7uzjU5JIJ1Zc8GdecsTleUAWcujVTwUyPkPN28LTeWvVuWzX9whLTg2urrZ34C0ZCg7ryfBvfk/I+z5Pegruz+xacrLxGrz/xahLTwJENWeA1su/mXPJZYM1jwyerBAuyl+Slm+QdnvhXak1sY3J1zd748QV3Zd4O7s68FdWUfWXy68hEgk5HZzwuNGCh8JWKwQLBmsOCDNYOFn4cPFsDhgwV1vuyQbJuuQrpzTWDXRHBPjiKkO6cOrG9COrM5z/hBpY8FCfjetkbKY6zpLzwYPng2wxcSLXsv82sh3bl7QnpzDyKb/uSZj3n7HBZZZJFFoIDm/wFM2SK+84xXgAAAAABJRU5ErkJggg==';

export const alt = 'Miskr Dires — Full-Stack Software Developer: web systems, APIs and Android APKs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(160deg, #050a08 0%, #040807 55%, #07110e 100%)',
          color: '#f1f7f4',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -140,
            top: -140,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(61,220,151,0.38) 0%, rgba(61,220,151,0) 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -120,
            bottom: -160,
            width: 460,
            height: 460,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(45,212,191,0.22) 0%, rgba(45,212,191,0) 70%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_DATA_URI} width={78} height={75} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.3 }}>Miskr Dires</span>
            <span style={{ fontSize: 15, letterSpacing: 3, color: '#3ddc97', textTransform: 'uppercase' }}>Full-Stack Software Developer</span>
          </div>
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              border: '1px solid rgba(61,220,151,0.35)',
              background: 'rgba(61,220,151,0.1)',
              borderRadius: 999,
              padding: '10px 20px',
              fontSize: 18,
              color: '#b9f3d9',
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: '#3ddc97' }} />
            Available for new opportunities
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 980 }}>
          <span style={{ fontSize: 20, letterSpacing: 5, color: '#3ddc97', textTransform: 'uppercase' }}>Code · Build · Innovate</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontSize: 56, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>
            <span>Turning ideas into</span>
            <span style={{ color: '#3ddc97' }}>powerful solutions</span>
          </div>
          <span style={{ fontSize: 24, color: 'rgba(241,247,244,0.74)' }}>
            Web applications · Android APKs · APIs and cloud systems
          </span>
        </div>

        <div style={{ display: 'flex', gap: 14, fontSize: 20, color: '#b9f3d9' }}>
          {['Next.js', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Kotlin', 'Tailwind CSS'].map((t) => (
            <div key={t} style={{ border: '1px solid rgba(61,220,151,0.25)', background: 'rgba(61,220,151,0.07)', borderRadius: 12, padding: '8px 18px' }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
